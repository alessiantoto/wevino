'use server';

import { cookies, headers } from 'next/headers';
import crypto from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from '@/lib/ratelimit';
import { getSigningSecret } from '@/lib/security';

const AFFILIATE_COOKIE_NAME = 'affiliate_session';

function signSessionPayload(payloadBase64: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadBase64)
    .digest('base64url');
}

export async function affiliateLoginAction(email: string, code: string) {
  try {
    // 🛡️ 1. Anti-Bot: Rate Limiting (Max 5 attempts per minute per IP)
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.affiliateLogin, ip, 'affiliateLogin');
    if (!allowed) {
      return { 
        success: false, 
        error: 'Too many attempts. For security reasons, please wait 1 minute before trying again.' 
      };
    }

    // 🛡️ 2. Input Sanitization & Anti-Injection Defense
    if (typeof email !== 'string' || typeof code !== 'string') {
      return { success: false, error: 'Invalid credentials.' };
    }

    // Block injection patterns (HTML tags, script tags, suspicious characters)
    if (/[<>{}]/i.test(email) || /[<>{}]/i.test(code)) {
      return { success: false, error: 'Forbidden characters detected.' };
    }

    const cleanedEmail = email.trim().toLowerCase().slice(0, 150);
    const cleanedCode = code.trim().toUpperCase().slice(0, 50);

    // Validate email structure
    if (!cleanedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      return { success: false, error: 'Invalid email address.' };
    }

    // Validate affiliate code format (alphanumeric with hyphens/underscores, 2 to 30 chars)
    if (!cleanedCode || !/^[A-Z0-9_-]{2,30}$/.test(cleanedCode)) {
      return { success: false, error: 'Invalid affiliate code format.' };
    }

    const escapeLike = (v: string) => v.replace(/[\\%_]/g, (m) => `\\${m}`);

    // 🛡️ 3. Safe Database Lookup
    const { data: affiliate, error } = await supabaseAdmin
      .from('affiliates')
      .select('id, name, email, code, status, social_links')
      .ilike('email', escapeLike(cleanedEmail))
      .ilike('code', escapeLike(cleanedCode))
      .maybeSingle();

    if (error || !affiliate) {
      return { success: false, error: 'Incorrect email or affiliate code.' };
    }

    if (affiliate.status === 'pending') {
      return { 
        success: false, 
        error: 'Your affiliate application is under review. You will be notified by email once approved by an administrator.' 
      };
    }

    if (affiliate.status !== 'active') {
      return { 
        success: false, 
        error: 'Your affiliate account is not active. Please contact us for details.' 
      };
    }

    // 🛡️ 4. Set Secure Session Cookie
    const rawLocale = String(affiliate.social_links?.locale || '').toLowerCase();
    const resolvedLocale = ['fr', 'nl', 'en', 'de'].includes(rawLocale) ? rawLocale : 'fr';

    const cookieStore = await cookies();
    const sessionData = JSON.stringify({
      id: affiliate.id,
      name: affiliate.name,
      email: affiliate.email,
      code: affiliate.code,
      locale: resolvedLocale
    });

    const encodedPayload = Buffer.from(sessionData).toString('base64url');
    const signature = signSessionPayload(encodedPayload);
    const signedCookieValue = `${encodedPayload}.${signature}`;

    cookieStore.set(AFFILIATE_COOKIE_NAME, signedCookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/'
    });

    return { success: true, locale: resolvedLocale };
  } catch (err: any) {
    console.error('Affiliate login error:', err);
    return { success: false, error: 'An error occurred while signing in.' };
  }
}

export async function affiliateLogoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(AFFILIATE_COOKIE_NAME);
  return { success: true };
}

export async function getAffiliateSession() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(AFFILIATE_COOKIE_NAME);

  if (!sessionCookie?.value) return null;

  try {
    const parts = sessionCookie.value.split('.');
    if (parts.length !== 2) return null;
    const [encodedPayload, providedSig] = parts;
    const expectedSig = signSessionPayload(encodedPayload);

    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const decoded = Buffer.from(encodedPayload, 'base64url').toString('utf-8');
    return JSON.parse(decoded) as {
      id: string;
      name: string;
      email: string;
      code: string;
      locale: string;
    };
  } catch (e) {
    return null;
  }
}
