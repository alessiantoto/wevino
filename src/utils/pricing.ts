export const FALLBACK_RATES: Record<string, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.85,
};

export type ProductPriceInput =
  | Record<string, number | string | null | undefined>
  | number
  | string
  | null
  | undefined;

export function getProductPrice(
  prices: ProductPriceInput,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _currency?: string
): number {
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

export function convertFromRon(
  amountEur: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _targetCurrency: string
): number {
  return Number(Number(amountEur || 0).toFixed(2));
}

export async function getServerExchangeRates() {
  return FALLBACK_RATES;
}

export interface CouponLike {
  code: string;
  type: "percentage" | "fixed_amount" | "free_shipping" | string;
  value: number;
  min_purchase?: number | null;
  max_discount?: number | null;
}

export interface CouponEffectResult {
  eligible: boolean;
  discountInclEur: number;
  discountExclEur: number;
  freeShipping: boolean;
  minPurchaseMissingEur: number;
}

export function computeCouponEffect(params: {
  coupon: CouponLike | null | undefined;
  subtotalInclEur: number;
  vatRatePercent?: number;
}): CouponEffectResult {
  const { coupon, subtotalInclEur, vatRatePercent = 21 } = params;
  if (!coupon || subtotalInclEur <= 0) {
    return {
      eligible: false,
      discountInclEur: 0,
      discountExclEur: 0,
      freeShipping: false,
      minPurchaseMissingEur: 0,
    };
  }

  const minPurchase = Number(coupon.min_purchase || 0);
  if (minPurchase > 0 && subtotalInclEur < minPurchase) {
    return {
      eligible: false,
      discountInclEur: 0,
      discountExclEur: 0,
      freeShipping: false,
      minPurchaseMissingEur: Math.max(0, Number((minPurchase - subtotalInclEur).toFixed(2))),
    };
  }

  if (coupon.type === "free_shipping") {
    return {
      eligible: true,
      discountInclEur: 0,
      discountExclEur: 0,
      freeShipping: true,
      minPurchaseMissingEur: 0,
    };
  }

  let discountIncl = 0;
  const val = Math.max(0, Number(coupon.value || 0));
  if (coupon.type === "percentage") {
    discountIncl = Number(((subtotalInclEur * Math.min(100, val)) / 100).toFixed(2));
    const maxDisc = Number(coupon.max_discount || 0);
    if (maxDisc > 0 && discountIncl > maxDisc) {
      discountIncl = Number(maxDisc.toFixed(2));
    }
  } else if (coupon.type === "fixed_amount") {
    discountIncl = Number(val.toFixed(2));
  }

  discountIncl = Math.min(Number(subtotalInclEur.toFixed(2)), Math.max(0, discountIncl));
  const vatDivisor = 1 + (Number.isFinite(vatRatePercent) ? vatRatePercent : 21) / 100;
  const discountExcl = Number((discountIncl / vatDivisor).toFixed(2));

  return {
    eligible: true,
    discountInclEur: discountIncl,
    discountExclEur: discountExcl,
    freeShipping: false,
    minPurchaseMissingEur: 0,
  };
}
