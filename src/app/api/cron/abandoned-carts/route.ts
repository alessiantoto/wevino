import { NextResponse } from 'next/server';
import { runAbandonedCartsCron } from '@/lib/abandoned-carts-runner';
import { timingSafeEqualStrings } from '@/lib/security';

// For Vercel Cron
export const maxDuration = 60;

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  const isDev = process.env.NODE_ENV === 'development';

  if (!isDev || cronSecret) {
    if (!cronSecret) {
      return NextResponse.json({ error: 'CRON_SECRET is not configured' }, { status: 503 });
    }
    const expected = `Bearer ${cronSecret}`;
    if (!authHeader || !timingSafeEqualStrings(authHeader, expected)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const result = await runAbandonedCartsCron();
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Cron Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
