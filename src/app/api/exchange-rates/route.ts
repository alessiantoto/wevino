import { NextResponse } from 'next/server';
import { getExchangeRates } from '@/app/actions/admin-settings';

// Default fallback exchange rates (EUR base)
const DEFAULT_RATES: Record<string, number> = {
  EUR: 1,
};

/**
 * GET /api/exchange-rates
 * Returns the admin-managed exchange rates (EUR base).
 * Cached for 5 minutes on the CDN edge; rates cannot be overridden from the client.
 */
export async function GET() {
  try {
    const dbRates = await getExchangeRates();
    const rates = dbRates ? { ...DEFAULT_RATES, ...dbRates } : DEFAULT_RATES;

    return NextResponse.json(
      { rates, base: 'EUR', updatedAt: new Date().toISOString() },
      {
        headers: {
          // Cache for 5 minutes publicly so every visitor gets fresh-enough rates
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
        },
      }
    );
  } catch (err) {
    console.error('Failed to fetch exchange rates:', err);
    return NextResponse.json(
      { rates: DEFAULT_RATES, base: 'EUR', fallback: true },
      { status: 200 }
    );
  }
}
