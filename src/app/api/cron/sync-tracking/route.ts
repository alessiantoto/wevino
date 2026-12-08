import { NextResponse } from 'next/server';
import { syncUndeliveredOrdersTracking } from '@/lib/tracking-sync';
import { timingSafeEqualStrings } from '@/lib/security';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Max allowed for Vercel Hobby/Pro functions

export async function GET(request: Request) {
  // Simple auth check for cron or manual invocation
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

  try {
    const result = await syncUndeliveredOrdersTracking(100);
    return NextResponse.json({
      success: true,
      message: `Tracking sync completed. Checked ${result.totalChecked} orders, updated ${result.updatedCount}, delivered ${result.deliveredCount}.`,
      result
    });
  } catch (error: any) {
    console.error('[CRON TRACKING] Error executing sync:', error);
    return NextResponse.json({ error: error.message || 'Internal Error' }, { status: 500 });
  }
}
