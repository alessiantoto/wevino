import { NextRequest, NextResponse } from 'next/server';
import { recordStoreEvent, AnalyticsEventType, StoreEventMetadata } from '@/lib/analytics';

export const runtime = 'edge';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|mediapartners|bingpreview|facebookexternalhit|facebot|ia_archiver|lighthouse|pagespeed|headless|phantom|playwright|puppeteer|curl|wget|python-requests|go-http-client|scrapy|semrush|ahrefs|mj12bot|dotbot|bytespider|gptbot|claudebot|anthropic|applebot|yandex|baiduspider|duckduckbot/i;

export async function POST(req: NextRequest) {
  try {
    // Reject obvious bot/crawler/cross-site probe requests before any DB write
    const rawUserAgent = req.headers.get('user-agent') || '';
    const secFetchSite = req.headers.get('sec-fetch-site');
    if (!rawUserAgent || BOT_UA_REGEX.test(rawUserAgent) || secFetchSite === 'cross-site') {
      return NextResponse.json({ success: true, ignored: true });
    }

    const body = await req.json().catch(() => ({}));
    const reqPath = String(body?.path || '');
    if (reqPath.startsWith('/admin') || reqPath.startsWith('/api') || reqPath.startsWith('/auth')) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const eventType: AnalyticsEventType = ['pageview', 'cart', 'checkout'].includes(body?.event)
      ? body.event
      : 'pageview';

    // 1. Manage persistent Visitor ID (1 year)
    let visitorId = req.cookies.get('wevino_vid')?.value;
    let isNewVisitor = false;
    if (!visitorId || !UUID_REGEX.test(visitorId)) {
      visitorId = crypto.randomUUID();
      isNewVisitor = true;
    }

    // 2. Manage Session ID (30-minute sliding window)
    let sessionId = req.cookies.get('wevino_sid')?.value;
    let isNewSession = false;
    if (!sessionId || !UUID_REGEX.test(sessionId)) {
      sessionId = crypto.randomUUID();
      isNewSession = true;
    }

    // 3. Extract Country from Vercel / Cloudflare Geo Headers (never trust body)
    const country = 
      req.headers.get('x-vercel-ip-country') || 
      req.headers.get('cf-ipcountry') || 
      'BE';

    // 4. Extract Device from User-Agent
    const userAgent = (req.headers.get('user-agent') || '').toLowerCase();
    let device = 'desktop';
    if (/ipad|tablet|(android(?!.*mobile))/i.test(userAgent)) {
      device = 'tablet';
    } else if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(userAgent)) {
      device = 'mobile';
    }

    // 5. Extract Source from UTM parameters, Document Referrer, or Headers
    const bodyReferrer = String(body?.referrer || '').slice(0, 500).toLowerCase();
    const headerReferer = String(req.headers.get('referer') || '').slice(0, 500).toLowerCase();
    const fullUrl = String(body?.url || body?.search || '').slice(0, 500).toLowerCase();

    // Check external referrer first, then headers, then fullUrl
    let source = 'direct';

    // A) UTM parameters check (highest priority for ads / campaigns / emails)
    if (
      fullUrl.includes('utm_source=google') ||
      fullUrl.includes('utm_medium=cpc') ||
      fullUrl.includes('gclid=')
    ) {
      source = 'google';
    } else if (
      fullUrl.includes('utm_source=facebook') ||
      fullUrl.includes('utm_source=instagram') ||
      fullUrl.includes('utm_source=tiktok') ||
      fullUrl.includes('utm_medium=social') ||
      fullUrl.includes('fbclid=') ||
      fullUrl.includes('ttclid=')
    ) {
      source = 'social';
    } else if (
      fullUrl.includes('utm_medium=email') ||
      fullUrl.includes('utm_source=newsletter') ||
      fullUrl.includes('utm_source=somelier') ||
      fullUrl.includes('utm_campaign=welcome')
    ) {
      source = 'email';
    } else {
      // B) Document / HTTP Referrer check
      const ref = bodyReferrer || (headerReferer.includes('wevino.be') ? '' : headerReferer);

      if (ref.includes('google.') || ref.includes('bing.') || ref.includes('yahoo.') || ref.includes('duckduckgo.')) {
        source = 'google';
      } else if (
        ref.includes('instagram.') ||
        ref.includes('facebook.') ||
        ref.includes('fb.com') ||
        ref.includes('tiktok.') ||
        ref.includes('t.co') ||
        ref.includes('twitter.') ||
        ref.includes('x.com') ||
        ref.includes('pinterest.') ||
        ref.includes('youtube.')
      ) {
        source = 'social';
      } else if (ref.includes('mail.') || ref.includes('webmail') || ref.includes('newsletter')) {
        source = 'email';
      } else if (ref && !ref.includes('wevino') && !ref.includes('localhost')) {
        source = 'other';
      }
    }

    const metadata: StoreEventMetadata = {
      country: country.toUpperCase(),
      device,
      source,
      isReturning: !isNewVisitor,
    };

    // 6. Record in Redis
    await recordStoreEvent(eventType, visitorId, sessionId, metadata);

    // 7. Return response with refreshed cookies
    const res = NextResponse.json({ 
      success: true, 
      visitorId, 
      sessionId,
      country: metadata.country,
      device: metadata.device 
    });

    // Set visitor cookie (1 year)
    res.cookies.set({
      name: 'wevino_vid',
      value: visitorId,
      maxAge: 365 * 24 * 60 * 60,
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
    });

    // Set session cookie (30 minutes sliding window)
    res.cookies.set({
      name: 'wevino_sid',
      value: sessionId,
      maxAge: 30 * 60,
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
    });

    return res;
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
