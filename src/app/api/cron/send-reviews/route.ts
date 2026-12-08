import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendReviewEmail } from '@/lib/resend-service';
import { resolveItemImage } from '@/lib/product-images';
import { timingSafeEqualStrings } from '@/lib/security';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  const isDev = process.env.NODE_ENV === 'development';

  // Enforce CRON_SECRET whenever configured (prevents GET CSRF via cookie auth)
  if (!isDev || cronSecret) {
    if (!cronSecret) {
      return new NextResponse('CRON_SECRET is not configured', { status: 503 });
    }
    if (!authHeader || !timingSafeEqualStrings(authHeader, `Bearer ${cronSecret}`)) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
  }

  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    // Fetch PAID & shipped/delivered orders from the last 7..60 days without review invite yet
    const { data: eligibleOrders, error: fetchError } = await supabaseAdmin
      .from('orders')
      .select('id, payment_intent_id, customer_email, customer_name, customer_firstname, locale, items')
      .eq('payment_status', 'paid')
      .in('status', ['shipped', 'delivered', 'completed'])
      .not('tracking_number', 'is', null)
      .lt('created_at', sevenDaysAgo.toISOString())
      .gte('created_at', sixtyDaysAgo.toISOString())
      .is('review_email_sent', false)
      .limit(50);

    if (fetchError) {
      console.error('Error fetching orders for review:', fetchError);
      return NextResponse.json({ error: 'DB Fetch Error' }, { status: 500 });
    }

    if (!eligibleOrders || eligibleOrders.length === 0) {
      return NextResponse.json({ message: 'No eligible orders found to send reviews.' });
    }

    const candidateEmails = Array.from(
      new Set(
        eligibleOrders
          .map((o) => String(o.customer_email || '').trim().toLowerCase())
          .filter((e) => e.includes('@'))
      )
    );

    const { data: unsubRows } =
      candidateEmails.length > 0
        ? await supabaseAdmin
            .from('unsubscribed_emails')
            .select('email, marketing')
            .in('email', candidateEmails)
        : { data: [] as any[] };

    const unsubscribedSet = new Set(
      (unsubRows || [])
        .filter((u: any) => u.marketing === false && u.email)
        .map((u: any) => String(u.email).trim().toLowerCase())
    );

    const sentThisRun = new Set<string>();
    const results = {
      sent: 0,
      failed: 0,
      skipped: 0,
      errors: [] as any[],
    };

    for (const order of eligibleOrders) {
      const emailNorm = String(order.customer_email || '').trim().toLowerCase();
      if (!emailNorm || !emailNorm.includes('@') || unsubscribedSet.has(emailNorm) || sentThisRun.has(emailNorm)) {
        results.skipped++;
        continue;
      }

      // Atomic claim prevents concurrent crons from sending duplicate review requests
      const { data: claimed } = await supabaseAdmin
        .from('orders')
        .update({ review_email_sent: true })
        .eq('id', order.id)
        .is('review_email_sent', false)
        .select('id');

      if (!claimed || claimed.length === 0) {
        results.skipped++;
        continue;
      }

      try {
        const rawItems = typeof order.items === 'string' ? JSON.parse(order.items) : (order.items || []);
        const enrichedItems = (Array.isArray(rawItems) ? rawItems : []).map((it: any) => ({
          ...it,
          image: it?.image || resolveItemImage(it),
        }));

        const orderData = {
          id: order.payment_intent_id || order.id,
          locale: order.locale || 'fr',
          customer: { name: order.customer_name || order.customer_firstname || 'WeVino' },
          items: enrichedItems,
        };

        await sendReviewEmail(emailNorm, orderData);
        sentThisRun.add(emailNorm);
        results.sent++;
        await delay(550);
      } catch (err: any) {
        console.error(`Failed to send review for order ${order.id}:`, err);
        await supabaseAdmin
          .from('orders')
          .update({ review_email_sent: false })
          .eq('id', order.id);
        results.failed++;
        results.errors.push({ id: order.id, error: err?.message || 'Error' });
      }
    }

    return NextResponse.json({
      message: 'Review cron job finished.',
      results
    });

  } catch (error: any) {
    console.error('Cron job review error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
