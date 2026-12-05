import { NextRequest, NextResponse } from 'next/server';
import { recordStoreEvent, AnalyticsEventType, StoreEventMetadata } from '@/lib/analytics';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const eventType: AnalyticsEventType = ['pageview', 'cart', 'checkout'].includes(body?.event)
      ? body.event
      : 'pageview';

    // 1. Manage persistent Visitor ID (1 year)
    let visitorId = req.cookies.get('primera_vid')?.value;
    let isNewVisitor = false;
    if (!visitorId || visitorId.length < 10) {
      visitorId = crypto.randomUUID();
      isNewVisitor = true;
    }

    // 2. Manage Session ID (30-minute sliding window)
    let sessionId = req.cookies.get('primera_sid')?.value;
    let isNewSession = false;
    if (!sessionId || sessionId.length < 10) {
      sessionId = crypto.randomUUID();
      isNewSession = true;
    }

    // 3. Extract Country from Vercel / Cloudflare Geo Headers
    const country = 
      req.headers.get('x-vercel-ip-country') || 
      req.headers.get('cf-ipcountry') || 
      body?.country || 
      'RO';

    // 4. Extract Device from User-Agent
    const userAgent = (req.headers.get('user-agent') || '').toLowerCase();
    let device = 'desktop';
    if (/ipad|tablet|(android(?!.*mobile))/i.test(userAgent)) {
      device = 'tablet';
    } else if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(userAgent)) {
      device = 'mobile';
    }

    // 5. Extract Source from UTM parameters, Document Referrer, or Headers
    const bodyReferrer = (body?.referrer || '').toLowerCase();
    const headerReferer = (req.headers.get('referer') || '').toLowerCase();
    const fullUrl = (body?.url || body?.search || '').toLowerCase();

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
      const ref = bodyReferrer || (headerReferer.includes('primeratop') ? '' : headerReferer);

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
      } else if (ref && !ref.includes('primera') && !ref.includes('localhost')) {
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
      name: 'primera_vid',
      value: visitorId,
      maxAge: 365 * 24 * 60 * 60,
      path: '/',
      sameSite: 'lax',
      httpOnly: false,
    });

    // Set session cookie (30 minutes sliding window)
    res.cookies.set({
      name: 'primera_sid',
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
