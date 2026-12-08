'use server';

import { headers } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from '@/lib/ratelimit';
import { verifyScopedToken } from '@/lib/security';

export async function unsubscribeEmail(email: string, sig?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.newsletter, ip, 'newsletter');
    if (!allowed) {
      return { success: false, error: 'Too many requests. Please try again later.' };
    }

    const cleanEmail = String(email || '').toLowerCase().trim().slice(0, 150);
    if (!cleanEmail || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanEmail)) {
      return { success: false, error: 'Invalid email address.' };
    }

    if (!sig || !verifyScopedToken('unsubscribe', cleanEmail, sig)) {
      return { success: false, error: 'Invalid unsubscribe signature.' };
    }

    const [{ error }, { error: subErr }] = await Promise.all([
      supabaseAdmin
        .from('unsubscribed_emails')
        .upsert({ email: cleanEmail, marketing: false }, { onConflict: 'email' }),
      supabaseAdmin
        .from('subscribers')
        .update({ is_active: false })
        .eq('email', cleanEmail),
    ]);

    if (error) throw error;
    if (subErr) console.warn('Subscriber deactivate warning:', subErr.message);
    return { success: true };
  } catch (err: any) {
    console.error('Error unsubscribing:', err);
    return { success: false, error: 'Unable to update unsubscribe preference.' };
  }
}
