import { NextResponse } from 'next/server';
import { processAbandonedCartsAutomated } from '@/app/actions/admin-abandoned-carts';

// For Vercel Cron
export const maxDuration = 60; // seconds

export async function GET(request: Request) {
  // Vercel trimite header-ul doar când CRON_SECRET este configurat.
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  
  const isDev = process.env.NODE_ENV === 'development';
  if (!isDev) {
    if (!cronSecret) {
      return NextResponse.json({ error: 'CRON_SECRET is not configured' }, { status: 503 });
    }
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  } else if (cronSecret && authHeader && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await processAbandonedCartsAutomated();
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Cron Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
