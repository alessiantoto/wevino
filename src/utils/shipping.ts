import type { CartItem } from "@/store/useCartStore";
import type { WeVinoLang } from "@/store/useWeVinoStore";

export type ReceiveMethod = "delivery" | "pickup";
export type CountryCode =
  | "BE"
  | "NL"
  | "LU"
  | "DE"
  | "FR"
  | "AT"
  | "DK"
  | "IT"
  | "PL"
  | "CZ"
  | "SK"
  | "HU"
  | "SI"
  | "ES"
  | "PT"
  | "HR"
  | "IE"
  | "RO"
  | "BG"
  | "EE"
  | "LV"
  | "LT"
  | "GR";

export type ShippingZone =
  | "core"
  | "west_north_central"
  | "central"
  | "iberian_adriatic_ireland"
  | "southeast_baltic";

export const DPD_MAX_KG = 20;
export const BOTTLE_KG = 1.35;

export interface CountryShippingOption {
  code: CountryCode;
  rate: number;
  zone: ShippingZone;
  freeShippingEligible: boolean;
  minDays: number;
  maxDays: number;
  label: Record<WeVinoLang, string>;
}

export const COUNTRY_OPTIONS: CountryShippingOption[] = [
  // Core Zone (freeShippingEligible: true, free >= €250)
  {
    code: "BE",
    rate: 12,
    zone: "core",
    freeShippingEligible: true,
    minDays: 1,
    maxDays: 2,
    label: { fr: "Belgique", nl: "België", en: "Belgium", de: "Belgien" },
  },
  {
    code: "NL",
    rate: 18,
    zone: "core",
    freeShippingEligible: true,
    minDays: 2,
    maxDays: 3,
    label: { fr: "Pays-Bas", nl: "Nederland", en: "Netherlands", de: "Niederlande" },
  },
  {
    code: "LU",
    rate: 18,
    zone: "core",
    freeShippingEligible: true,
    minDays: 2,
    maxDays: 3,
    label: { fr: "Luxembourg", nl: "Luxemburg", en: "Luxembourg", de: "Luxemburg" },
  },
  {
    code: "DE",
    rate: 18,
    zone: "core",
    freeShippingEligible: true,
    minDays: 2,
    maxDays: 4,
    label: { fr: "Allemagne", nl: "Duitsland", en: "Germany", de: "Deutschland" },
  },
  {
    code: "FR",
    rate: 25,
    zone: "core",
    freeShippingEligible: true,
    minDays: 2,
    maxDays: 4,
    label: { fr: "France", nl: "Frankrijk", en: "France", de: "Frankreich" },
  },

  // Western & Northern-Central EU (freeShippingEligible: false, €29)
  {
    code: "AT",
    rate: 29,
    zone: "west_north_central",
    freeShippingEligible: false,
    minDays: 3,
    maxDays: 4,
    label: { fr: "Autriche", nl: "Oostenrijk", en: "Austria", de: "Österreich" },
  },
  {
    code: "DK",
    rate: 29,
    zone: "west_north_central",
    freeShippingEligible: false,
    minDays: 3,
    maxDays: 4,
    label: { fr: "Danemark", nl: "Denemarken", en: "Denmark", de: "Dänemark" },
  },
  {
    code: "IT",
    rate: 29,
    zone: "west_north_central",
    freeShippingEligible: false,
    minDays: 3,
    maxDays: 5,
    label: { fr: "Italie", nl: "Italië", en: "Italy", de: "Italien" },
  },
  {
    code: "PL",
    rate: 29,
    zone: "west_north_central",
    freeShippingEligible: false,
    minDays: 3,
    maxDays: 5,
    label: { fr: "Pologne", nl: "Polen", en: "Poland", de: "Polen" },
  },

  // Central Europe (freeShippingEligible: false, €32)
  {
    code: "CZ",
    rate: 32,
    zone: "central",
    freeShippingEligible: false,
    minDays: 3,
    maxDays: 5,
    label: { fr: "Tchéquie", nl: "Tsjechië", en: "Czechia", de: "Tschechien" },
  },
  {
    code: "SK",
    rate: 32,
    zone: "central",
    freeShippingEligible: false,
    minDays: 4,
    maxDays: 5,
    label: { fr: "Slovaquie", nl: "Slowakije", en: "Slovakia", de: "Slowakei" },
  },
  {
    code: "HU",
    rate: 32,
    zone: "central",
    freeShippingEligible: false,
    minDays: 4,
    maxDays: 6,
    label: { fr: "Hongrie", nl: "Hongarije", en: "Hungary", de: "Ungarn" },
  },
  {
    code: "SI",
    rate: 32,
    zone: "central",
    freeShippingEligible: false,
    minDays: 4,
    maxDays: 6,
    label: { fr: "Slovénie", nl: "Slovenië", en: "Slovenia", de: "Slowenien" },
  },

  // Iberian, Adriatic & Ireland (freeShippingEligible: false, €35–€38)
  {
    code: "ES",
    rate: 35,
    zone: "iberian_adriatic_ireland",
    freeShippingEligible: false,
    minDays: 4,
    maxDays: 6,
    label: { fr: "Espagne", nl: "Spanje", en: "Spain", de: "Spanien" },
  },
  {
    code: "PT",
    rate: 35,
    zone: "iberian_adriatic_ireland",
    freeShippingEligible: false,
    minDays: 4,
    maxDays: 7,
    label: { fr: "Portugal", nl: "Portugal", en: "Portugal", de: "Portugal" },
  },
  {
    code: "HR",
    rate: 35,
    zone: "iberian_adriatic_ireland",
    freeShippingEligible: false,
    minDays: 4,
    maxDays: 6,
    label: { fr: "Croatie", nl: "Kroatië", en: "Croatia", de: "Kroatien" },
  },
  {
    code: "IE",
    rate: 38,
    zone: "iberian_adriatic_ireland",
    freeShippingEligible: false,
    minDays: 4,
    maxDays: 7,
    label: { fr: "Irlande", nl: "Ierland", en: "Ireland", de: "Irland" },
  },

  // South-Eastern & Baltic EU (freeShippingEligible: false, €42)
  {
    code: "RO",
    rate: 42,
    zone: "southeast_baltic",
    freeShippingEligible: false,
    minDays: 5,
    maxDays: 7,
    label: { fr: "Roumanie", nl: "Roemenië", en: "Romania", de: "Rumänien" },
  },
  {
    code: "BG",
    rate: 42,
    zone: "southeast_baltic",
    freeShippingEligible: false,
    minDays: 5,
    maxDays: 7,
    label: { fr: "Bulgarie", nl: "Bulgarije", en: "Bulgaria", de: "Bulgarien" },
  },
  {
    code: "EE",
    rate: 42,
    zone: "southeast_baltic",
    freeShippingEligible: false,
    minDays: 5,
    maxDays: 7,
    label: { fr: "Estonie", nl: "Estland", en: "Estonia", de: "Estland" },
  },
  {
    code: "LV",
    rate: 42,
    zone: "southeast_baltic",
    freeShippingEligible: false,
    minDays: 5,
    maxDays: 7,
    label: { fr: "Lettonie", nl: "Letland", en: "Latvia", de: "Lettland" },
  },
  {
    code: "LT",
    rate: 42,
    zone: "southeast_baltic",
    freeShippingEligible: false,
    minDays: 5,
    maxDays: 7,
    label: { fr: "Lituanie", nl: "Litouwen", en: "Lithuania", de: "Litauen" },
  },
  {
    code: "GR",
    rate: 42,
    zone: "southeast_baltic",
    freeShippingEligible: false,
    minDays: 5,
    maxDays: 8,
    label: { fr: "Grèce", nl: "Griekenland", en: "Greece", de: "Griechenland" },
  },
];

const COUNTRY_OPTION_MAP: Record<CountryCode, CountryShippingOption> = Object.fromEntries(
  COUNTRY_OPTIONS.map((opt) => [opt.code, opt])
) as Record<CountryCode, CountryShippingOption>;

const VALID_COUNTRY_CODE_SET = new Set<string>(COUNTRY_OPTIONS.map((opt) => opt.code));

export const DEFAULT_DPD_RATES_EUR: Record<CountryCode, number> = Object.fromEntries(
  COUNTRY_OPTIONS.map((opt) => [opt.code, opt.rate])
) as Record<CountryCode, number>;

export function isValidCountryCode(code: unknown): code is CountryCode {
  return typeof code === "string" && VALID_COUNTRY_CODE_SET.has(code.trim().toUpperCase());
}

export function doesCountryQualifyForFreeShipping(code: unknown): boolean {
  if (typeof code !== "string") return false;
  const upper = code.trim().toUpperCase() as CountryCode;
  return Boolean(COUNTRY_OPTION_MAP[upper]?.freeShippingEligible);
}

export function getCountryOption(
  code: CountryCode | string,
  ratesOverride?: Partial<Record<CountryCode, number>>
): CountryShippingOption {
  const upper = String(code || "BE").trim().toUpperCase();
  const base = isValidCountryCode(upper) ? COUNTRY_OPTION_MAP[upper] : COUNTRY_OPTIONS[0];
  const override = ratesOverride?.[base.code];
  if (typeof override === "number" && Number.isFinite(override) && override >= 0) {
    return { ...base, rate: override };
  }
  return base;
}

export interface DpdShippingResult {
  parcelRateInclEur: number;
  shippingInclEur: number;
  qualifiesFreeShipping: boolean;
  isFreeShipping: boolean;
  freeShippingEligible: boolean;
  amountToFreeEur: number;
}

export function calculateDpdShipping(params: {
  subtotalInclEur: number;
  receiveMethod: ReceiveMethod;
  country: CountryCode;
  parcelCount: number;
  freeShippingEnabled: boolean;
  freeShippingThresholdEur: number;
  shippingRatesEur?: Partial<Record<CountryCode, number>>;
}): DpdShippingResult {
  const option = getCountryOption(params.country, params.shippingRatesEur);
  const parcelRateInclEur = option.rate;
  const threshold = Math.max(0, Number(params.freeShippingThresholdEur || 0));
  const freeShippingEligible = doesCountryQualifyForFreeShipping(option.code);
  const qualifiesFreeShipping =
    params.receiveMethod === "delivery" &&
    params.freeShippingEnabled &&
    threshold > 0 &&
    freeShippingEligible &&
    params.subtotalInclEur >= threshold;

  const shippingInclEur =
    params.receiveMethod === "pickup" || qualifiesFreeShipping
      ? 0
      : Number((parcelRateInclEur * Math.max(1, params.parcelCount)).toFixed(2));

  const amountToFreeEur =
    params.freeShippingEnabled && threshold > 0 && freeShippingEligible
      ? Math.max(0, Number((threshold - params.subtotalInclEur).toFixed(2)))
      : 0;

  return {
    parcelRateInclEur,
    shippingInclEur,
    qualifiesFreeShipping,
    isFreeShipping: params.receiveMethod === "pickup" || qualifiesFreeShipping,
    freeShippingEligible,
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
