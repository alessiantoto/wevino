import type { CartItem } from "@/store/useCartStore";
import type { WeVinoLang } from "@/store/useWeVinoStore";

export type ReceiveMethod = "delivery" | "pickup";
export type CountryCode = "BE" | "NL" | "LU" | "DE" | "FR";

export const DPD_MAX_KG = 20;
export const BOTTLE_KG = 1.35;

export interface CountryShippingOption {
  code: CountryCode;
  rate: number;
  label: Record<WeVinoLang, string>;
}

export const COUNTRY_OPTIONS: CountryShippingOption[] = [
  { code: "BE", rate: 12, label: { fr: "Belgique", nl: "België", en: "Belgium", de: "Belgien" } },
  { code: "NL", rate: 18, label: { fr: "Pays-Bas", nl: "Nederland", en: "Netherlands", de: "Niederlande" } },
  { code: "LU", rate: 18, label: { fr: "Luxembourg", nl: "Luxemburg", en: "Luxembourg", de: "Luxemburg" } },
  { code: "DE", rate: 18, label: { fr: "Allemagne", nl: "Duitsland", en: "Germany", de: "Deutschland" } },
  { code: "FR", rate: 25, label: { fr: "France", nl: "Frankrijk", en: "France", de: "Frankreich" } },
];

export function getCountryOption(
  code: CountryCode,
  ratesOverride?: Partial<Record<CountryCode, number>>
): CountryShippingOption {
  const base = COUNTRY_OPTIONS.find((c) => c.code === code) || COUNTRY_OPTIONS[0];
  const override = ratesOverride?.[base.code];
  if (typeof override === "number" && Number.isFinite(override) && override >= 0) {
    return { ...base, rate: override };
  }
  return base;
}

export function calculateDpdShipping(params: {
  subtotalInclEur: number;
  receiveMethod: ReceiveMethod;
  country: CountryCode;
  parcelCount: number;
  freeShippingEnabled: boolean;
  freeShippingThresholdEur: number;
  shippingRatesEur?: Partial<Record<CountryCode, number>>;
}) {
  const option = getCountryOption(params.country, params.shippingRatesEur);
  const parcelRateInclEur = option.rate;
  const threshold = Math.max(0, Number(params.freeShippingThresholdEur || 0));
  const qualifiesFreeShipping =
    params.receiveMethod === "delivery" &&
    params.freeShippingEnabled &&
    threshold > 0 &&
    params.subtotalInclEur >= threshold;

  const shippingInclEur =
    params.receiveMethod === "pickup" || qualifiesFreeShipping
      ? 0
      : Number((parcelRateInclEur * Math.max(1, params.parcelCount)).toFixed(2));

  const amountToFreeEur =
    params.freeShippingEnabled && threshold > 0
      ? Math.max(0, Number((threshold - params.subtotalInclEur).toFixed(2)))
      : 0;

  return {
    parcelRateInclEur,
    shippingInclEur,
    qualifiesFreeShipping,
    isFreeShipping: params.receiveMethod === "pickup" || qualifiesFreeShipping,
    amountToFreeEur,
  };
}

export function calculateParcelSummary(items: Pick<CartItem, "quantity" | "weight" | "metadata">[]) {
  const totalBottles = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalWeightKg = items.reduce((sum, item) => {
    const isMagnum = String(item.metadata?.format || "")
      .toLowerCase()
      .includes("magnum");
    const w = item.weight || (isMagnum ? 2.6 : BOTTLE_KG);
    return sum + w * item.quantity;
  }, 0);

  const parcelCount =
    totalBottles > 0 ? Math.max(1, Math.ceil(totalWeightKg / DPD_MAX_KG)) : 1;
  const parcelFillPct = Math.min(
    100,
    (totalWeightKg / (parcelCount * DPD_MAX_KG)) * 100
  );
  const remainingKg = Math.max(0, parcelCount * DPD_MAX_KG - totalWeightKg);
  const extraBottlesFit = Math.floor((remainingKg + 1e-9) / BOTTLE_KG);

  return {
    totalBottles,
    totalWeightKg,
    parcelCount,
    parcelFillPct,
    extraBottlesFit,
  };
}
