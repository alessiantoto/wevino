import { unstable_cache } from "next/cache";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase-admin";
import {
  DEFAULT_WEVINO_BUSINESS_CONFIG,
  toPublicBusinessConfig,
  type PublicBusinessConfig,
  type WeVinoBusinessConfig,
} from "@/lib/wevino-config-types";

export const BUSINESS_CONFIG_KEY = "wevino_business_config";

const LEGAL_MERCHANT_STREET = "Ed. Schelfhoutstraat 172";

function mergeWithEnvDefaults(raw: unknown): WeVinoBusinessConfig {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const str = (k: string, fallback: string) =>
    typeof obj[k] === "string" && String(obj[k]).trim() !== ""
      ? String(obj[k]).trim()
      : fallback;

  const envBce =
    process.env.WEVINO_BCE ||
    process.env.NEXT_PUBLIC_WEVINO_BCE ||
    DEFAULT_WEVINO_BUSINESS_CONFIG.bceNumber;
  const envIban = process.env.WEVINO_IBAN || "";
  const envBic = process.env.WEVINO_BIC || "";
  const envBeneficiary =
    process.env.WEVINO_BENEFICIARY || DEFAULT_WEVINO_BUSINESS_CONFIG.sepaBeneficiary;
  const envFromEmail = process.env.RESEND_FROM_EMAIL || "";
  const envReplyTo = process.env.RESEND_REPLY_TO || "";

  const parsedFromEmail = (() => {
    if (typeof obj.fromEmail === "string" && obj.fromEmail.trim()) {
      return obj.fromEmail.trim();
    }
    const match = envFromEmail.match(/<([^>]+)>/);
    return match ? match[1].trim() : envFromEmail.includes("@") ? envFromEmail.trim() : DEFAULT_WEVINO_BUSINESS_CONFIG.fromEmail;
  })();

  const vatRaw = Number(obj.vatRatePercent);

  return {
    siteUrl: str("siteUrl", DEFAULT_WEVINO_BUSINESS_CONFIG.siteUrl).replace(/\/+$/, ""),
    brandName: str("brandName", DEFAULT_WEVINO_BUSINESS_CONFIG.brandName),
    founderName: str("founderName", DEFAULT_WEVINO_BUSINESS_CONFIG.founderName),
    foundedYear: str("foundedYear", DEFAULT_WEVINO_BUSINESS_CONFIG.foundedYear),
    contactEmail: str("contactEmail", DEFAULT_WEVINO_BUSINESS_CONFIG.contactEmail),
    notificationEmail: str(
      "notificationEmail",
      str("contactEmail", DEFAULT_WEVINO_BUSINESS_CONFIG.notificationEmail)
    ),
    fromEmail: parsedFromEmail,
    fromName: str("fromName", DEFAULT_WEVINO_BUSINESS_CONFIG.fromName),
    replyToEmail: str(
      "replyToEmail",
      envReplyTo || str("contactEmail", DEFAULT_WEVINO_BUSINESS_CONFIG.replyToEmail)
    ),
    phone: str("phone", DEFAULT_WEVINO_BUSINESS_CONFIG.phone),
    whatsappNumber: str(
      "whatsappNumber",
      DEFAULT_WEVINO_BUSINESS_CONFIG.whatsappNumber
    ).replace(/[^\d]/g, ""),
    instagramUrl: str("instagramUrl", DEFAULT_WEVINO_BUSINESS_CONFIG.instagramUrl),
    street:
      typeof obj.street === "string" && obj.street.trim()
        ? obj.street.trim()
        : LEGAL_MERCHANT_STREET,
    postalCode: str("postalCode", DEFAULT_WEVINO_BUSINESS_CONFIG.postalCode),
    city: str("city", DEFAULT_WEVINO_BUSINESS_CONFIG.city),
    country: str("country", DEFAULT_WEVINO_BUSINESS_CONFIG.country),
    countryCode: str("countryCode", DEFAULT_WEVINO_BUSINESS_CONFIG.countryCode),
    bceNumber: typeof obj.bceNumber === "string" && obj.bceNumber.trim() ? obj.bceNumber.trim() : envBce,
    sepaIban:
      typeof obj.sepaIban === "string" && obj.sepaIban.trim()
        ? obj.sepaIban.replace(/\s+/g, "").toUpperCase()
        : envIban.replace(/\s+/g, "").toUpperCase(),
    sepaBic:
      typeof obj.sepaBic === "string" && obj.sepaBic.trim()
        ? obj.sepaBic.replace(/\s+/g, "").toUpperCase()
        : envBic.replace(/\s+/g, "").toUpperCase(),
    sepaBeneficiary:
      typeof obj.sepaBeneficiary === "string" && obj.sepaBeneficiary.trim()
        ? obj.sepaBeneficiary.trim()
        : envBeneficiary,
    vatRatePercent: Number.isFinite(vatRaw) && vatRaw >= 0 && vatRaw <= 30 ? vatRaw : 21,
  };
}

export async function fetchWeVinoFullConfigUncached(): Promise<WeVinoBusinessConfig> {
  if (!isSupabaseAdminConfigured) {
    return mergeWithEnvDefaults(null);
  }
  try {
    const [{ data: bizRow }, { data: notifRow }] = await Promise.all([
      supabaseAdmin
        .from("store_settings")
        .select("value")
        .eq("key", BUSINESS_CONFIG_KEY)
        .maybeSingle(),
      supabaseAdmin
        .from("store_settings")
        .select("value")
        .eq("key", "notification_email")
        .maybeSingle(),
    ]);

    const merged = mergeWithEnvDefaults(bizRow?.value);
    if (
      notifRow?.value &&
      typeof notifRow.value === "string" &&
      notifRow.value.includes("@") &&
      !(bizRow?.value && (bizRow.value as Record<string, unknown>).notificationEmail)
    ) {
      merged.notificationEmail = notifRow.value.trim().toLowerCase();
    }
    return merged;
  } catch (err) {
    console.error("[wevino-settings] Failed to fetch business config:", err);
    return mergeWithEnvDefaults(null);
  }
}

const getCachedFullConfig = unstable_cache(
  async (): Promise<WeVinoBusinessConfig> => fetchWeVinoFullConfigUncached(),
  ["wevino-business-config-v1"],
  {
    revalidate: 604800, // 7d; invalidated immediately on admin save via revalidateTag('settings')
    tags: ["settings", "store_settings"],
  }
);

/**
 * Full server-side business config (includes SEPA IBAN, BIC, notificationEmail).
 * NEVER pass directly to client bundles — use getWeVinoPublicConfig() for SSR props.
 */
export async function getWeVinoFullConfig(): Promise<WeVinoBusinessConfig> {
  return getCachedFullConfig();
}

/**
 * Public-safe storefront config (strips SEPA IBAN/BIC & private operational email addresses).
 */
export async function getWeVinoPublicConfig(): Promise<PublicBusinessConfig> {
  const full = await getCachedFullConfig();
  return toPublicBusinessConfig(full);
}

export function formatSenderAddress(
  cfg: Pick<WeVinoBusinessConfig, "fromName" | "fromEmail">,
  labelSuffix?: string
): string {
  const name = labelSuffix ? `${cfg.fromName} ${labelSuffix}` : cfg.fromName;
  return `${name} <${cfg.fromEmail}>`;
}
