import { NextResponse } from 'next/server';
import { timingSafeEqualStrings } from '@/lib/security';

export const maxDuration = 60; // seconds

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  const isDev = process.env.NODE_ENV === 'development';
  if (!isDev) {
    if (!cronSecret) {
      return NextResponse.json({ error: 'CRON_SECRET is not configured' }, { status: 503 });
    }
    if (!authHeader || !timingSafeEqualStrings(authHeader, `Bearer ${cronSecret}`)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  } else if (cronSecret && authHeader && !timingSafeEqualStrings(authHeader, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const results: any = {};

  // 1. Abandoned Carts
  try {
    console.log('[CRON DAILY] Starting abandoned carts...');
    const { GET: runAbandonedCarts } = await import('../abandoned-carts/route');
    const res1 = await runAbandonedCarts(request);
    results.abandonedCarts = res1.status === 200 ? await res1.json() : 'failed';
  } catch (err: any) {
    console.error('[CRON DAILY] Abandoned carts error:', err);
    results.abandonedCarts = { error: err.message };
  }

  // 2. Sync Tracking (AWB)
  try {
    console.log('[CRON DAILY] Starting sync tracking...');
    const { GET: runSyncTracking } = await import('../sync-tracking/route');
    const res2 = await runSyncTracking(request);
    results.syncTracking = res2.status === 200 ? await res2.json() : 'failed';
  } catch (err: any) {
    console.error('[CRON DAILY] Sync tracking error:', err);
    results.syncTracking = { error: err.message };
  }

  // 3. Send Reviews
  try {
    console.log('[CRON DAILY] Starting send reviews...');
    const { GET: runSendReviews } = await import('../send-reviews/route');
    const res3 = await runSendReviews(request);
    
    // send-reviews might return new NextResponse('Unauthorized') which isn't json, 
    // but on success it returns NextResponse.json()
    const contentType = res3.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      results.sendReviews = res3.status === 200 ? await res3.json() : 'failed';
    } else {
      results.sendReviews = res3.status === 200 ? await res3.text() : 'failed';
    }
  } catch (err: any) {
    console.error('[CRON DAILY] Send reviews error:', err);
    results.sendReviews = { error: err.message };
  }

  // 4. Stripe Reconciliation Sweep (recover any missed paid orders)
  try {
    console.log('[CRON DAILY] Starting Stripe reconciliation sweep...');
    const { reconcileRecentWeVinoStripeOrders } = await import('@/lib/wevino-stripe');
    results.stripeReconcile = await reconcileRecentWeVinoStripeOrders({ daysBack: 7, limit: 50 });
  } catch (err: any) {
    console.error('[CRON DAILY] Stripe reconciliation error:', err);
    results.stripeReconcile = { error: err?.message || 'failed' };
  }

  // 5. R2 Orphan Media Cleanup (remove unreferenced uploaded files older than 24h)
  try {
    console.log('[CRON DAILY] Starting R2 orphan media cleanup...');
    const { auditAndCleanR2Orphans } = await import('@/lib/media-cleanup');
    results.mediaCleanup = await auditAndCleanR2Orphans({ dryRun: false, minAgeHours: 24 });
  } catch (err: any) {
    console.error('[CRON DAILY] R2 media cleanup error:', err);
    results.mediaCleanup = { error: err?.message || 'failed' };
  }

  return NextResponse.json({ success: true, results });
}
