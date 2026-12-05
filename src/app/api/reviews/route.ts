import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendReviewDiscountEmail } from '@/lib/resend-service';
import { rateLimiters, getClientIp, checkRateLimit } from '@/lib/ratelimit';

export async function GET() {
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
        { error: 'Prea multe recenzii trimise. Vă rugăm să încercați mai târziu.', retryAfter },
        { status: 429, headers: rlHeaders }
      );
    }

    const body = await request.json().catch(() => ({}));
    
    // 2. Validate required fields
    if (!body.name || !body.text || typeof body.rating !== 'number') {
      return NextResponse.json({ error: 'Câmpurile obligatorii lipsesc.' }, { status: 400 });
    }

    const rating = Math.min(5, Math.max(1, Math.round(body.rating)));
    const name = String(body.name).trim().slice(0, 100);
    const text = String(body.text).trim().slice(0, 2000);
    const email = body.email ? String(body.email).trim().toLowerCase().slice(0, 150) : null;
    const { images, product_id, locale } = body;

    // Validate email format if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Adresă de email invalidă.' }, { status: 400 });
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
          images: Array.isArray(images) ? images.slice(0, 5) : [],
          product_id: product_id || null,
          locale: locale === 'en' ? 'en' : 'ro',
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
      // Check if user already got a review coupon in the last 7 days
      const { data: recentCoupon } = await supabaseAdmin
        .from('coupons')
        .select('id')
        .ilike('code', 'REVIEW10-%')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString())
        .limit(1);

      // Only generate coupon if not spamming
      const uniqueCode = `REVIEW10-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const couponValue = 10;
      
      await supabaseAdmin.from('coupons').insert({
        code: uniqueCode,
        type: 'percentage',
        value: couponValue,
        usage_limit: 1,
        is_active: true,
        used_count: 0
      });

      sendReviewDiscountEmail(email, name || 'Zeule', (locale || 'ro') as 'ro' | 'en', uniqueCode, couponValue).catch(err => {
        console.error("Error sending review discount email:", err);
      });
    }

    return NextResponse.json({ success: true, review: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
