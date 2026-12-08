'use server';

import crypto from 'crypto';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { revalidateTag } from 'next/cache';
import { sendReviewDiscountEmail } from '@/lib/resend-service';
import { subscribeToNewsletter } from '@/app/actions/newsletter';
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from '@/lib/ratelimit';
import { isValidSafeImageUrl } from '@/lib/security';
import { headers } from 'next/headers';

export async function submitReviewWithReward(reviewData: {
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
  image_url?: string;
  email: string;
  locale: 'fr' | 'nl' | 'en' | 'de';
}) {
  try {
    // 🛡️ 1. Rate Limiting Check
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.reviews, ip, 'submit-review');
    if (!allowed) {
      return { success: false, error: 'Too many reviews submitted. Please try again later.' };
    }

    // 🛡️ 2. Input Sanitization & Validation
    const cleanEmail = (reviewData.email || '').trim().toLowerCase().slice(0, 150);
    if (!cleanEmail || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanEmail)) {
      return { success: false, error: 'Invalid email address.' };
    }

    const cleanName = (reviewData.customer_name || '').trim().slice(0, 100);
    const cleanComment = (reviewData.comment || '').trim().slice(0, 2000);
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(reviewData.rating) || 5)));
    const safeImageUrl = isValidSafeImageUrl(reviewData.image_url) ? reviewData.image_url : null;

    if (!cleanName || !cleanComment) {
      return { success: false, error: 'Name and review comment are required.' };
    }

    // 1. Insert Review
    const { data: review, error: reviewError } = await supabaseAdmin
      .from('reviews')
      .insert({
        product_id: reviewData.product_id || null,
        customer_name: cleanName,
        rating: cleanRating,
        comment: cleanComment,
        image_url: safeImageUrl,
        status: 'pending'
      })
      .select()
      .single();

    if (reviewError) {
      console.error('Error inserting review:', reviewError);
      return { success: false, error: 'Failed to submit review' };
    }

    // 🛡️ Anti-abuse: Skip reward coupon if review coupons were recently minted in spam window
    const { data: recentCoupon } = await supabaseAdmin
      .from('coupons')
      .select('id')
      .ilike('code', 'THX-%')
      .gte('created_at', new Date(Date.now() - 10 * 60 * 1000).toISOString())
      .limit(3);

    if (recentCoupon && recentCoupon.length >= 3) {
      return { success: true, couponCode: null };
    }

    // 2. Generate Unique Coupon Code
    // Format: THX-[FIRSTNAME]-[4RANDOM_DIGITS]
    const firstName = cleanName.split(' ')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 10);
    const randomDigits = crypto.randomInt(1000, 10000);
    const couponCode = `THX-${firstName || 'CLIENT'}-${randomDigits}`;

    // 3. Calculate Expiration (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // 4. Insert into coupons
    const { error: couponError } = await supabaseAdmin
      .from('coupons')
      .insert({
        code: couponCode,
        description: `Review reward for ${cleanName}`,
        type: 'percentage',
        value: 5, // 5% discount
        usage_limit: 1, // can only be used once
        expires_at: expiresAt.toISOString(),
        is_active: true,
        is_stackable: false
      });

    if (couponError) {
      console.error('Error creating reward coupon:', couponError);
      return { success: true, couponCode: null };
    }

    // 5. Only insert new subscriber record if not previously opted out (never clear existing unsubscribe!)
    try {
      const { data: existingUnsub } = await supabaseAdmin
        .from('unsubscribed_emails')
        .select('marketing')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (!existingUnsub) {
        await supabaseAdmin.from('subscribers').upsert(
          {
            email: cleanEmail,
            full_name: cleanName,
            locale: reviewData.locale || 'fr',
            source: 'review',
            is_active: true,
            subscribed_at: new Date().toISOString(),
          },
          { onConflict: 'email', ignoreDuplicates: true }
        );
      }
    } catch (subError) {
      console.error('Error checking/saving review subscriber:', subError);
    }

    // 6. Send the email with the coupon
    try {
      await sendReviewDiscountEmail(
        cleanEmail,
        cleanName,
        (reviewData.locale || 'fr') as any,
        couponCode,
        5 // 5% value
      );
    } catch (emailError) {
      console.error('Error sending review discount email:', emailError);
      // We don't fail the whole process if email fails, they still get the code on screen
    }

    // Optional: Revalidate reviews cache if any
    try {
      revalidateTag('reviews', 'max');
    } catch (e) {
      // Ignore
    }

    return { 
      success: true, 
      couponCode 
    };

  } catch (error: any) {
    console.error('Unexpected error in submitReviewWithReward:', error);
    return { success: false, error: error.message };
  }
}
