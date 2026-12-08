import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-admin';
import { sendReviewDiscountEmail } from '@/lib/resend-service';
import { rateLimiters, getClientIp, checkRateLimit } from '@/lib/ratelimit';
import { isValidSafeImageUrl } from '@/lib/security';

export async function GET() {
  if (!isSupabaseAdminConfigured) {
    return NextResponse.json(
      { reviews: [] },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
    );
  }
  try {
    const status = 'approved'; // Force only approved reviews to be public

    const { data: rawReviews, error } = await supabaseAdmin
      .from('reviews')
      .select('id, customer_name, rating, comment, images, item_type, fit, locale, created_at, product:products(name, slug, main_image)')
      .eq('status', status)
      .order('created_at', { ascending: false })
      .limit(40);

    if (error) {
      console.error("Error fetching reviews:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Map DB fields back to the format expected by the frontend
    const reviews = rawReviews?.map(r => ({
      ...r,
      name: r.customer_name,
      text: r.comment,
      product: r.product ? {
        ...r.product,
        image: (r.product as any).main_image || ''
      } : null
    }));

    return NextResponse.json(
      { reviews },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // 1. Rate limiting check
    const ip = getClientIp(request);
    const { allowed, retryAfter, headers: rlHeaders } = await checkRateLimit(
      rateLimiters.reviews,
      ip,
      'reviews'
    );

    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many reviews submitted. Please try again later.', retryAfter },
        { status: 429, headers: rlHeaders }
      );
    }

    const body = await request.json().catch(() => ({}));
    
    // 2. Validate required fields
    if (!body.name || !body.text || typeof body.rating !== 'number') {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
    }

    const rating = Math.min(5, Math.max(1, Math.round(body.rating)));
    const name = String(body.name).trim().slice(0, 100);
    const text = String(body.text).trim().slice(0, 2000);
    const email = body.email ? String(body.email).trim().toLowerCase().slice(0, 150) : null;
    const { images, product_id, locale } = body;

    const safeImages = Array.isArray(images)
      ? images.filter((u: unknown) => isValidSafeImageUrl(u)).slice(0, 5)
      : [];

    // Validate email format if provided
    if (email && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
      return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
    }

    // 3. Insert review as pending
    const { data, error } = await supabaseAdmin
      .from('reviews')
      .insert([
        {
          customer_name: name,
          email,
          comment: text,
          rating,
          images: safeImages,
          product_id: product_id || null,
          locale: ['fr', 'nl', 'en', 'de'].includes(String(locale || '').toLowerCase()) ? String(locale).toLowerCase() : 'fr',
          status: 'pending'
        }
      ])
      .select('id')
      .single();

    if (error) {
      console.error("Error inserting review:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // 4. Send discount email if email provided, with anti-abuse check
    if (email) {
      // Check if review coupons were recently minted (anti-abuse spam guard)
      const { data: recentCoupon } = await supabaseAdmin
        .from('coupons')
        .select('id')
        .ilike('code', 'REVIEW10-%')
        .gte('created_at', new Date(Date.now() - 10 * 60 * 1000).toISOString())
        .limit(3);

      // Only generate coupon if not spamming
      if (!recentCoupon || recentCoupon.length < 3) {
        const uniqueCode = `REVIEW10-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const couponValue = 10;
        
        await supabaseAdmin.from('coupons').insert({
          code: uniqueCode,
          type: 'percentage',
          value: couponValue,
          usage_limit: 1,
          is_active: true,
          used_count: 0
        });

        sendReviewDiscountEmail(email, name || 'Client', String(locale || 'fr'), uniqueCode, couponValue).catch(err => {
          console.error("Error sending review discount email:", err);
        });
      }
    }

    return NextResponse.json({ success: true, review: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
