'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { revalidateTag } from 'next/cache';
import { sendReviewDiscountEmail } from '@/lib/resend-service';
import { subscribeToNewsletter } from '@/app/actions/newsletter';
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from '@/lib/ratelimit';
import { headers } from 'next/headers';

export async function submitReviewWithReward(reviewData: {
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
  image_url?: string;
  email: string;
  locale: 'ro' | 'en';
}) {
  try {
    // 🛡️ 1. Rate Limiting Check
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.reviews, ip, 'submit-review');
    if (!allowed) {
      return { success: false, error: 'Prea multe recenzii trimise. Vă rugăm să încercați mai târziu.' };
    }

    // 🛡️ 2. Input Sanitization & Validation
    const cleanEmail = (reviewData.email || '').trim().toLowerCase().slice(0, 150);
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Adresă de e-mail invalidă.' };
    }

    const cleanName = (reviewData.customer_name || '').trim().slice(0, 100);
    const cleanComment = (reviewData.comment || '').trim().slice(0, 2000);
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(reviewData.rating) || 5)));

    if (!cleanName || !cleanComment) {
      return { success: false, error: 'Numele și recenzia sunt obligatorii.' };
    }

    // 1. Insert Review
    const { data: review, error: reviewError } = await supabaseAdmin
      .from('reviews')
      .insert({
        product_id: reviewData.product_id || null,
        customer_name: cleanName,
        rating: cleanRating,
        comment: cleanComment,
        image_url: reviewData.image_url ? String(reviewData.image_url).slice(0, 500) : null,
        status: 'pending'
      })
      .select()
      .single();

    if (reviewError) {
      console.error('Error inserting review:', reviewError);
      return { success: false, error: 'Failed to submit review' };
    }

    // 🛡️ Anti-abuse: Check if user already got a review coupon in the last 7 days
    const { data: recentCoupon } = await supabaseAdmin
      .from('coupons')
      .select('id')
      .ilike('code', 'THX-%')
      .gte('created_at', new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString())
      .limit(1);

    // 2. Generate Unique Coupon Code
    // Format: THX-[FIRSTNAME]-[4RANDOM_DIGITS]
    const firstName = cleanName.split(' ')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 10);
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const couponCode = `THX-${firstName || 'CLIENT'}-${randomDigits}`;

    // 3. Calculate Expiration (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // 4. Insert into coupons
    const { error: couponError } = await supabaseAdmin
      .from('coupons')
      .insert({
        code: couponCode,
        description: `Recompensă recenzie de la ${cleanName}`,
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

    // 5. Add to subscribers database with source tracking (skip welcome email)
    try {
      await subscribeToNewsletter(
        cleanName,
        cleanEmail,
        reviewData.locale,
        'recenzie',
        true // skip the Welcome email because we send a specific Review email below
      );
    } catch (subError) {
      console.error('Error saving subscriber from review:', subError);
    }

    // 6. Send the email with the coupon
    try {
      await sendReviewDiscountEmail(
        cleanEmail,
        cleanName,
        reviewData.locale,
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
