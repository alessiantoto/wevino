import { Currency } from "@/store/useRegionStore";
import { getProductPrice } from "./pricing";

export const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€",
  RON: "€",
  USD: "$",
  GBP: "£",
};

/**
 * Formats a price that is ALREADY in EUR.
 * Uses Belgian/European comma formatting: €75,00
 */
export function formatRawPrice(amount: number, _targetCurrency?: Currency | string): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formattedNumber = safeAmount.toFixed(2).replace(".", ",");
  return `€\u00A0${formattedNumber}`;
}

export function formatPrice(priceData: any, _targetCurrency?: Currency | string): string {
  const numericPrice = getProductPrice(priceData, "EUR");
  return formatRawPrice(numericPrice, "EUR");
}
