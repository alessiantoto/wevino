export const FALLBACK_RATES: Record<string, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
};

export function getProductPrice(prices: any, _currency?: string): number {
  if (typeof prices === "object" && prices !== null) {
    if (prices["EUR"] !== undefined && prices["EUR"] !== null) {
      return Number(prices["EUR"]);
    }
    if (prices["RON"] !== undefined && prices["RON"] !== null) {
      return Number(prices["RON"]);
    }
    const firstVal = Object.values(prices)[0];
    return Number(firstVal || 0);
  }

  return Number(prices || 0);
}

export function getExclVatPrice(inclVatPrice: number, explicitExcl?: number): number {
  if (typeof explicitExcl === "number" && explicitExcl > 0) {
    return explicitExcl;
  }
  return Number((inclVatPrice / 1.21).toFixed(2));
}

export function convertFromRon(amountEur: number, _targetCurrency: string): number {
  return Number(Number(amountEur || 0).toFixed(2));
}

export async function getServerExchangeRates() {
  return FALLBACK_RATES;
}
