import { getShippingConfig } from "@/app/actions/shipping";
import { getWeVinoWinesServer } from "@/lib/wevino-catalog";
import { getWeVinoFullConfig } from "@/lib/wevino-settings";
import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { computeCouponEffect } from "@/utils/pricing";
import {
  calculateDpdShipping,
  DPD_MAX_KG,
  isValidCountryCode,
  type CountryCode,
} from "@/utils/shipping";
import type { WineEntry } from "@/lib/data/wines";

export interface RawClientOrderItem {
  id?: unknown;
  slug?: unknown;
  name?: unknown;
  quantity?: unknown;
  lineTotal?: unknown;
}

export interface ValidatedOrderItem {
  id: string;
  slug: string;
  name: string;
  image?: string;
  quantity: number;
  unitPriceInclEur: number;
  unitPriceExclEur: number;
  lineInclEur: number;
  lineExclEur: number;
  lineTotalFormatted: string;
  weightKg: number;
}

export interface AuthoritativeOrderTotals {
  items: ValidatedOrderItem[];
  subtotalInclEur: number;
  subtotalExclEur: number;
  shippingInclEur: number;
  shippingExclEur: number;
  discountInclEur: number;
  discountExclEur: number;
  couponId: string | null;
  couponCode: string | null;
  couponFreeShipping: boolean;
  totalExclEur: number;
  vatAmountEur: number;
  totalInclEur: number;
  vatRatePercent: number;
  parcelCount: number;
  totalWeightKg: number;
  subtotalFormatted: string;
  discountFormatted: string;
  shippingFormatted: string;
  totalExclFormatted: string;
  vatFormatted: string;
  totalFormatted: string;
}

export function formatEur(amount: number): string {
  return `€${amount.toFixed(2).replace(".", ",")}`;
}

function normalizeLookup(val: string): string {
  return val
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export async function calculateAuthoritativeOrderTotals(params: {
  rawItems: RawClientOrderItem[];
  receiveMethod: "delivery" | "pickup";
  country: string;
  vatMode?: "incl" | "excl" | "TVAC" | "HTVA";
  couponCode?: string | null;
}): Promise<AuthoritativeOrderTotals> {
  const [wines, shippingCfg, biz] = await Promise.all([
    getWeVinoWinesServer(),
    getShippingConfig(),
    getWeVinoFullConfig(),
  ]);

  const bySlug = new Map<string, WineEntry>();
  const byId = new Map<string, WineEntry>();
  const byTitle = new Map<string, WineEntry>();

  for (const w of wines) {
    bySlug.set(w.slug.toLowerCase(), w);
    byId.set(String(w.id).toLowerCase(), w);
    const fullName = `${w.name} ${w.vintage === "NV" ? "NV" : w.vintage}`;
    byTitle.set(normalizeLookup(fullName), w);
    byTitle.set(normalizeLookup(w.name), w);
  }

  const vatRate = Number.isFinite(biz.vatRatePercent) ? biz.vatRatePercent : 21;
  const vatDivisor = 1 + vatRate / 100;
  const showExcl = params.vatMode === "excl" || params.vatMode === "HTVA";

  // Live stock check against Supabase DB so 24h cache never allows overselling 0-stock items
  const liveStockById = new Map<string, { stock: number; active: boolean; priceIncl: number }>();
  if (isSupabaseAdminConfigured) {
    const { data: liveProds } = await supabaseAdmin
      .from("products")
      .select("id, stock_quantity, is_active, price_numeric")
      .limit(1000);
    if (Array.isArray(liveProds)) {
      for (const lp of liveProds) {
        liveStockById.set(String(lp.id).toLowerCase(), {
          stock: Number(lp.stock_quantity ?? 0),
          active: lp.is_active !== false,
          priceIncl: lp.price_numeric ? Number(lp.price_numeric) : 0,
        });
      }
    }
  }

  // Aggregate duplicate SKUs so one cart with split rows respects combined bottle stock
  const aggregatedMap = new Map<string, { matched: WineEntry; quantity: number }>();

  for (const raw of params.rawItems) {
    const qtyRaw = Number(raw.quantity);
    if (!Number.isFinite(qtyRaw) || qtyRaw <= 0) {
      throw new Error("Invalid item quantity.");
    }
    const quantity = Math.min(999, Math.floor(qtyRaw));

    const slugCandidate = String(raw.slug || "").trim().toLowerCase();
    const idCandidate = String(raw.id || "").trim().toLowerCase();
    const nameCandidate = normalizeLookup(String(raw.name || ""));

    const matched =
      (slugCandidate && bySlug.get(slugCandidate)) ||
      (idCandidate && byId.get(idCandidate)) ||
      (nameCandidate && byTitle.get(nameCandidate));

    if (!matched || matched.priceInclVat <= 0) {
      throw new Error(
        `Unknown or unavailable wine reference: ${String(raw.name || raw.slug || raw.id || "item")}`
      );
    }

    const key = String(matched.id).toLowerCase();
    const existing = aggregatedMap.get(key);
    if (existing) {
      existing.quantity = Math.min(999, existing.quantity + quantity);
    } else {
      aggregatedMap.set(key, { matched, quantity });
    }
  }

  const validatedItems: ValidatedOrderItem[] = [];
  let totalWeightKg = 0;

  for (const { matched, quantity } of aggregatedMap.values()) {
    const liveRow = liveStockById.get(String(matched.id).toLowerCase());
    if (liveRow && !liveRow.active) {
      throw new Error(`${matched.name} (${matched.vintage}) n'est plus disponible.`);
    }
    const availableStock = liveRow ? liveRow.stock : matched.stock;
    if (availableStock < quantity) {
      throw new Error(
        availableStock <= 0
          ? `${matched.name} (${matched.vintage}) est en rupture de stock.`
          : `Stock insuffisant pour ${matched.name} (${matched.vintage}) : ${availableStock} disponible(s).`
      );
    }

    const effectiveIncl = liveRow && liveRow.priceIncl > 0 ? liveRow.priceIncl : matched.priceInclVat;
    const unitIncl = Number(effectiveIncl.toFixed(2));
    const unitExcl = Number((unitIncl / vatDivisor).toFixed(2));

    const lineIncl = Number((unitIncl * quantity).toFixed(2));
    const lineExcl = Number((unitExcl * quantity).toFixed(2));
    const unitWeight = matched.format.toLowerCase().includes("magnum") ? 2.6 : 1.35;
    totalWeightKg += unitWeight * quantity;

    const displayName = `${matched.name} (${matched.vintage})`;
    validatedItems.push({
      id: matched.id,
      slug: matched.slug,
      name: displayName,
      image: matched.image,
      quantity,
      unitPriceInclEur: unitIncl,
      unitPriceExclEur: unitExcl,
      lineInclEur: lineIncl,
      lineExclEur: lineExcl,
      lineTotalFormatted: formatEur(showExcl ? lineExcl : lineIncl),
      weightKg: Number((unitWeight * quantity).toFixed(2)),
    });
  }

  if (validatedItems.length === 0) {
    throw new Error("Cart is empty.");
  }

  const subtotalInclEur = Number(
    validatedItems.reduce((sum, i) => sum + i.lineInclEur, 0).toFixed(2)
  );
  const subtotalExclEur = Number((subtotalInclEur / vatDivisor).toFixed(2));

  let couponId: string | null = null;
  let appliedCouponCode: string | null = null;
  let couponFreeShipping = false;
  let discountInclEur = 0;
  let discountExclEur = 0;

  const rawCouponCode = String(params.couponCode || "").trim().toUpperCase().slice(0, 64);
  if (rawCouponCode) {
    if (!/^[A-Z0-9_-]{2,64}$/.test(rawCouponCode) || !isSupabaseAdminConfigured) {
      throw new Error("Invalid discount code.");
    }
    const { data: coupon, error: couponErr } = await supabaseAdmin
      .from("coupons")
      .select("id, code, type, value, min_purchase, max_discount, starts_at, expires_at, is_active, usage_limit, used_count")
      .eq("code", rawCouponCode)
      .single();

    if (couponErr || !coupon || !coupon.is_active) {
      throw new Error("Invalid or inactive discount code.");
    }
    const now = new Date();
    if (coupon.starts_at && new Date(coupon.starts_at) > now) {
      throw new Error("Discount code is not active yet.");
    }
    if (coupon.expires_at && new Date(coupon.expires_at) < now) {
      throw new Error("Discount code has expired.");
    }
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      throw new Error("Discount code usage limit reached.");
    }
    if (coupon.min_purchase && subtotalInclEur < Number(coupon.min_purchase)) {
      throw new Error(`Minimum purchase of €${Number(coupon.min_purchase).toFixed(2)} not met for coupon.`);
    }

    const effect = computeCouponEffect({
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: Number(coupon.value),
        min_purchase: coupon.min_purchase ? Number(coupon.min_purchase) : null,
        max_discount: coupon.max_discount ? Number(coupon.max_discount) : null,
      },
      subtotalInclEur,
      vatRatePercent: vatRate,
    });

    if (!effect.eligible) {
      throw new Error("Discount code eligibility criteria not met.");
    }

    couponId = String(coupon.id);
    appliedCouponCode = String(coupon.code);
    couponFreeShipping = effect.freeShipping;
    discountInclEur = effect.discountInclEur;
    discountExclEur = effect.discountExclEur;
  }

  const totalWeightRounded = Number(totalWeightKg.toFixed(2));
  if (params.receiveMethod === "delivery") {
    const rawUpper = String(params.country || "").trim().toUpperCase();
    if (!isValidCountryCode(rawUpper)) {
      throw new Error(
        "Destination non disponible pour la livraison DPD standard — veuillez demander un devis via notre formulaire de contact."
      );
    }
    if (totalWeightRounded > DPD_MAX_KG) {
      throw new Error(
        `Commande supérieure à ${DPD_MAX_KG} kg (${totalWeightRounded.toFixed(1)} kg) : tarifs DPD valables jusqu'à 20 kg. Merci d'utiliser notre formulaire de contact pour un devis personnalisé.`
      );
    }
  }

  const parcelCount =
    params.receiveMethod === "pickup"
      ? 1
      : Math.max(1, Math.ceil(totalWeightKg / DPD_MAX_KG));

  let shippingInclEur = 0;
  if (params.receiveMethod === "delivery" && !couponFreeShipping) {
    const rawUpper = String(params.country || "").trim().toUpperCase();
    const code: CountryCode = isValidCountryCode(rawUpper) ? rawUpper : "BE";
    const netForFreeShipping = Math.max(
      0,
      Number((subtotalInclEur - discountInclEur).toFixed(2))
    );
    const dpd = calculateDpdShipping({
      subtotalInclEur: netForFreeShipping,
      receiveMethod: "delivery",
      country: code,
      parcelCount,
      freeShippingEnabled: shippingCfg.free_shipping_enabled !== false,
      freeShippingThresholdEur: Number(shippingCfg.free_shipping_threshold_eur ?? 250),
      shippingRatesEur: shippingCfg.shipping_rates_eur,
    });
    shippingInclEur = dpd.shippingInclEur;
  }

  const shippingExclEur = Number((shippingInclEur / vatDivisor).toFixed(2));
  const totalInclEur = Math.max(
    0,
    Number((subtotalInclEur - discountInclEur + shippingInclEur).toFixed(2))
  );
  const totalExclEur = Number((totalInclEur / vatDivisor).toFixed(2));
  const vatAmountEur = Number((totalInclEur - totalExclEur).toFixed(2));

  return {
    items: validatedItems,
    subtotalInclEur,
    subtotalExclEur,
    shippingInclEur,
    shippingExclEur,
    discountInclEur,
    discountExclEur,
    couponId,
    couponCode: appliedCouponCode,
    couponFreeShipping,
    totalExclEur,
    vatAmountEur,
    totalInclEur,
    vatRatePercent: vatRate,
    parcelCount,
    totalWeightKg: totalWeightRounded,
    subtotalFormatted: formatEur(showExcl ? subtotalExclEur : subtotalInclEur),
    discountFormatted:
      discountInclEur > 0
        ? `-${formatEur(showExcl ? discountExclEur : discountInclEur)}`
        : "",
    shippingFormatted: shippingInclEur === 0 ? "€0,00" : formatEur(showExcl ? shippingExclEur : shippingInclEur),
    totalExclFormatted: formatEur(totalExclEur),
    vatFormatted: formatEur(vatAmountEur),
    totalFormatted: formatEur(totalInclEur),
  };
}

export async function generateWeVinoOrderRef(): Promise<string> {
  const year = new Date().getFullYear();
  let prefix = "WV";
  if (isSupabaseAdminConfigured) {
    try {
      const [{ data: rpcNum, error }, { data: prefixRow }] = await Promise.all([
        supabaseAdmin.rpc("increment_invoice_counter"),
        supabaseAdmin
          .from("store_settings")
          .select("value")
          .eq("key", "order_prefix")
          .maybeSingle(),
      ]);
      const customPrefix = String(prefixRow?.value || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
      if (customPrefix && customPrefix !== "WEVINO") {
        prefix = customPrefix;
      }
      if (!error && typeof rpcNum === "number" && rpcNum > 0) {
        return `${prefix}-${year}-${String(rpcNum).padStart(4, "0")}`;
      }
    } catch {
      // Fallback to cryptographic random ref if schema not seeded yet
    }
  }
  const crypto = await import("crypto");
  return `${prefix}-${year}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}
