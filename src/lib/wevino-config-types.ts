export interface PublicBusinessConfig {
  siteUrl: string;
  brandName: string;
  founderName: string;
  foundedYear: string;
  contactEmail: string;
  phone: string;
  whatsappNumber: string;
  instagramUrl: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  countryCode: string;
  bceNumber: string;
  vatRatePercent: number;
}

export interface WeVinoBusinessConfig extends PublicBusinessConfig {
  notificationEmail: string;
  fromEmail: string;
  fromName: string;
  replyToEmail: string;
  sepaIban: string;
  sepaBic: string;
  sepaBeneficiary: string;
}

export const DEFAULT_WEVINO_BCE = "BE 0891.049.720";

export const DEFAULT_PUBLIC_BUSINESS_CONFIG: PublicBusinessConfig = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("http")
    ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "")
    : "https://www.wevino.be",
  brandName: "WEVINO",
  founderName: "Jurgen De Weghe",
  foundedYear: "2007",
  contactEmail: "jdeweghe@wevino.be",
  phone: "+32 475 39 87 55",
  whatsappNumber: "32475398755",
  instagramUrl: "https://www.instagram.com/wevino.be",
  street: "",
  postalCode: "1770",
  city: "Liedekerke",
  country: "Belgium",
  countryCode: "BE",
  bceNumber: process.env.NEXT_PUBLIC_WEVINO_BCE || DEFAULT_WEVINO_BCE,
  vatRatePercent: 21,
};

export const DEFAULT_WEVINO_BUSINESS_CONFIG: WeVinoBusinessConfig = {
  ...DEFAULT_PUBLIC_BUSINESS_CONFIG,
  street: "",
  notificationEmail: "jdeweghe@wevino.be",
  fromEmail: "noreply@wevino.be",
  fromName: "WeVino",
  replyToEmail: "jdeweghe@wevino.be",
  sepaIban: "",
  sepaBic: "",
  sepaBeneficiary: "WeVino / Jurgen De Weghe",
};

/**
 * Strip operational/private fields before passing business config to client state.
 */
export function toPublicBusinessConfig(
  cfg?: Partial<WeVinoBusinessConfig> | null
): PublicBusinessConfig {
  const merged = { ...DEFAULT_PUBLIC_BUSINESS_CONFIG, ...(cfg || {}) };
  return {
    siteUrl: String(merged.siteUrl || DEFAULT_PUBLIC_BUSINESS_CONFIG.siteUrl).replace(/\/+$/, ""),
    brandName: String(merged.brandName || DEFAULT_PUBLIC_BUSINESS_CONFIG.brandName),
    founderName: String(merged.founderName || DEFAULT_PUBLIC_BUSINESS_CONFIG.founderName),
    foundedYear: String(merged.foundedYear || DEFAULT_PUBLIC_BUSINESS_CONFIG.foundedYear),
    contactEmail: String(merged.contactEmail || DEFAULT_PUBLIC_BUSINESS_CONFIG.contactEmail),
    phone: String(merged.phone || DEFAULT_PUBLIC_BUSINESS_CONFIG.phone),
    whatsappNumber: String(merged.whatsappNumber || DEFAULT_PUBLIC_BUSINESS_CONFIG.whatsappNumber).replace(/[^\d]/g, ""),
    instagramUrl: String(merged.instagramUrl || DEFAULT_PUBLIC_BUSINESS_CONFIG.instagramUrl),
    // Never expose merchant street address publicly on storefront/client store; keep invoices server-side.
    street: "",
    postalCode: String(merged.postalCode || DEFAULT_PUBLIC_BUSINESS_CONFIG.postalCode),
    city: String(merged.city || DEFAULT_PUBLIC_BUSINESS_CONFIG.city),
    country: String(merged.country || DEFAULT_PUBLIC_BUSINESS_CONFIG.country),
    countryCode: String(merged.countryCode || DEFAULT_PUBLIC_BUSINESS_CONFIG.countryCode),
    bceNumber: String(merged.bceNumber || DEFAULT_PUBLIC_BUSINESS_CONFIG.bceNumber),
    vatRatePercent:
      Number.isFinite(Number(merged.vatRatePercent)) && Number(merged.vatRatePercent) >= 0
        ? Number(merged.vatRatePercent)
        : 21,
  };
}

export function buildTelHref(phone: string): string {
  const cleaned = String(phone || "").replace(/[^\d+]/g, "");
  return `tel:${cleaned || "+32475398755"}`;
}

export function buildWhatsAppHref(whatsappNumber: string, message?: string): string {
  const digits = String(whatsappNumber || "").replace(/[^\d]/g, "") || "32475398755";
  return message
    ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${digits}`;
}
