"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { revalidatePath } from "next/cache";
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from "@/lib/ratelimit";
import { headers } from "next/headers";

export type DiscountType = 'percentage' | 'fixed_amount' | 'free_shipping';

export interface CouponData {
  id?: string;
  code: string;
  type: DiscountType;
  value: number;
  usage_limit: number | null;
  expiry_date: string | null;
  is_active?: boolean;
  used_count?: number;
}

/**
 * FETCH ALL COUPONS
 * Synchronized with the elite multi-type schema.
 */
export async function getCoupons(): Promise<CouponData[]> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error("Unauthorized.");

  const { data, error } = await supabaseAdmin
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("❌ Error fetching coupons:", error);
    return [];
  }

  return (data || []).map((c: CouponData & { expires_at?: string | null; times_used?: number }) => ({
    ...c,
    expiry_date: c.expires_at || c.expiry_date || null,
    used_count: c.used_count ?? c.times_used ?? 0,
  }));
}

/**
 * CREATE A NEW COUPON
 * Supports Percentage, Fixed Amount, and Free Shipping.
 */
export async function createCoupon(data: Omit<CouponData, 'id' | 'used_count' | 'is_active'>) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error("Unauthorized.");

  if (!data || !data.code || typeof data.code !== "string") {
    return { success: false, error: "Invalid coupon data." };
  }

  const { error } = await supabaseAdmin
    .from('coupons')
    .insert({
      code: data.code.toUpperCase(),
      type: data.type,
      value: data.type === 'free_shipping' ? 0 : data.value,
      usage_limit: data.usage_limit || null,
      expires_at: data.expiry_date || null, // Linked to the expires_at column in schema
      is_active: true,
      used_count: 0,
      created_at: new Date().toISOString()
    });

  if (error) {
    console.error("❌ Error creating coupon:", error);
    return { success: false, error: error.message };
  }

  revalidatePath('/[locale]/admin/coupons', 'page');
  revalidatePath('/[locale]/admin/marketing', 'layout');
  return { success: true };
}

/**
 * UPDATE AN EXISTING COUPON
 */
export async function updateCoupon(id: string, data: Omit<CouponData, 'id' | 'used_count' | 'is_active'>) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error("Unauthorized.");

  if (!id || !data || !data.code || typeof data.code !== "string") {
    return { success: false, error: "Datele cuponului sunt invalide." };
  }

  const { error } = await supabaseAdmin
    .from('coupons')
    .update({
      code: data.code.toUpperCase(),
      type: data.type,
      value: data.type === 'free_shipping' ? 0 : data.value,
      usage_limit: data.usage_limit || null,
      expires_at: data.expiry_date || null
    })
    .eq('id', id);

  if (error) {
    console.error("❌ Error updating coupon:", error);
    return { success: false, error: error.message };
  }

  revalidatePath('/[locale]/admin/coupons', 'page');
  revalidatePath('/[locale]/admin/marketing', 'layout');
  return { success: true };
}

const COUPON_MESSAGES = {
  fr: {
    rateLimited: 'Trop de tentatives. Veuillez patienter quelques minutes.',
    invalid: 'Code promo invalide ou introuvable.',
    inactive: "Ce code promo n'est pas actif.",
    notStarted: "Ce code promo n'est pas encore valide.",
    limitReached: "Ce code promo a atteint sa limite d'utilisation.",
    expired: 'Ce code promo a expiré.',
    minPurchase: (min: number) =>
      `Montant minimum requis pour ce code : €${min.toFixed(2).replace('.', ',')}.`,
    error: 'Erreur lors de la vérification du code promo.',
  },
  nl: {
    rateLimited: 'Te veel pogingen. Gelieve enkele minuten te wachten.',
    invalid: 'Ongeldige of onbekende kortingscode.',
    inactive: 'Deze kortingscode is niet actief.',
    notStarted: 'Deze kortingscode is nog niet geldig.',
    limitReached: 'Deze kortingscode heeft de gebruikslimiet bereikt.',
    expired: 'Deze kortingscode is verlopen.',
    minPurchase: (min: number) =>
      `Minimumbestelbedrag voor deze code: €${min.toFixed(2).replace('.', ',')}.`,
    error: 'Fout bij het controleren van de kortingscode.',
  },
  en: {
    rateLimited: 'Too many coupon attempts. Please wait a few minutes.',
    invalid: 'Invalid discount code.',
    inactive: 'This discount code is not active.',
    notStarted: 'This discount code is not valid yet.',
    limitReached: 'This discount code has reached its usage limit.',
    expired: 'This discount code has expired.',
    minPurchase: (min: number) =>
      `Minimum order value for this code is €${min.toFixed(2).replace('.', ',')}.`,
    error: 'Error validating discount code.',
  },
  de: {
    rateLimited: 'Zu viele Versuche. Bitte warten Sie einige Minuten.',
    invalid: 'Ungültiger oder unbekannter Gutscheincode.',
    inactive: 'Dieser Gutscheincode ist nicht aktiv.',
    notStarted: 'Dieser Gutscheincode ist noch nicht gültig.',
    limitReached: 'Dieser Gutscheincode hat sein Nutzungslimit erreicht.',
    expired: 'Dieser Gutscheincode ist abgelaufen.',
    minPurchase: (min: number) =>
      `Mindestbestellwert für diesen Code: €${min.toFixed(2).replace('.', ',')}.`,
    error: 'Fehler bei der Prüfung des Gutscheincodes.',
  },
} as const;

/**
 * VALIDATE A COUPON FOR CHECKOUT
 * Used on the client side to apply discounts.
 */
export async function validateCoupon(
  code: string,
  subtotal: number = 0,
  lang: 'fr' | 'nl' | 'en' | 'de' = 'fr'
) {
  const msgs = COUPON_MESSAGES[lang] || COUPON_MESSAGES.fr;
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.coupon, ip, 'coupon');
    if (!allowed) {
      return { isValid: false, message: msgs.rateLimited };
    }

    if (!code || typeof code !== "string") {
      return { isValid: false, message: msgs.invalid };
    }

    const cleanCode = code.trim().toUpperCase().slice(0, 64);
    if (!/^[A-Z0-9_-]{2,64}$/.test(cleanCode)) {
      return { isValid: false, message: msgs.invalid };
    }

    const { data: coupon, error } = await supabaseAdmin
      .from('coupons')
      .select('id, code, description, type, value, min_purchase, max_discount, starts_at, expires_at, is_active, is_stackable, usage_limit, used_count')
      .eq('code', cleanCode)
      .single();

    if (error || !coupon) {
      return { isValid: false, message: msgs.invalid };
    }

    if (!coupon.is_active) {
      return { isValid: false, message: msgs.inactive };
    }

    const now = new Date();
    if (coupon.starts_at && new Date(coupon.starts_at) > now) {
      return { isValid: false, message: msgs.notStarted };
    }

    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return { isValid: false, message: msgs.limitReached };
    }

    if (coupon.expires_at && new Date(coupon.expires_at) < now) {
      return { isValid: false, message: msgs.expired };
    }

    if (coupon.min_purchase && subtotal < Number(coupon.min_purchase)) {
      return { isValid: false, message: msgs.minPurchase(Number(coupon.min_purchase)) };
    }

    return {
      isValid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description ?? null,
        type: coupon.type,
        value: coupon.value,
        min_purchase: coupon.min_purchase ?? null,
        max_discount: coupon.max_discount ?? null,
        starts_at: coupon.starts_at ?? null,
        expires_at: coupon.expires_at ?? null,
        usage_limit: null,
        used_count: 0,
        is_active: true,
        is_stackable: Boolean(coupon.is_stackable),
        created_at: '',
      },
    };
  } catch (error) {
    console.error("❌ Error validating coupon:", error);
    return { isValid: false, message: msgs.error };
  }
}

/**
 * DELETE A COUPON
 */
export async function deleteCoupon(id: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error("Unauthorized.");

  if (!id) {
    return { success: false, error: "Invalid ID." };
  }

  const { error } = await supabaseAdmin
    .from('coupons')
    .delete()
    .eq('id', id);

  if (error) {
    console.error("❌ Error deleting coupon:", error);
    return { success: false, error: error.message };
  }

  revalidatePath('/[locale]/admin/coupons', 'page');
  revalidatePath('/[locale]/admin/marketing', 'layout');
  return { success: true };
}

/**
 * TOGGLE COUPON STATUS (ACTIVATE/DEACTIVATE)
 */
export async function toggleCouponStatus(id: string, currentStatus: boolean) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error("Unauthorized.");

  if (!id) throw new Error("Invalid ID.");

  const { error } = await supabaseAdmin
    .from("coupons")
    .update({ is_active: !currentStatus })
    .eq("id", id);

  if (error) throw error;

  revalidatePath("/[locale]/admin/coupons", "page");
  revalidatePath("/[locale]/admin/marketing", "layout");
}

/**
 * GENERATE A DYNAMIC SCRATCH COUPON
 * Win probability:
 * 60% chance -> 5% discount
 * 20% chance -> 7% discount
 * 20% chance -> 10% discount
 */
export async function generateScratchCoupon() {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.coupon, ip, 'generate-scratch-coupon');
    if (!allowed) {
      return { success: false, error: 'Too many requests. Please wait a few minutes.' };
    }

    const crypto = await import('crypto');
    const roll = crypto.randomInt(0, 100);
    let discountValue = 5;

    if (roll < 20) {
      discountValue = 10;
    } else if (roll < 40) {
      discountValue = 7;
    } else {
      discountValue = 5;
    }

    // Generate unique code: SCRATCH-XXXXXX
    const randomStr = crypto.randomBytes(3).toString('hex').toUpperCase();
    const code = `SCRATCH-${randomStr}`;

    // Valid for 24 hours
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + 24);

    const { error } = await supabaseAdmin
      .from('coupons')
      .insert({
        code,
        type: 'percentage',
        value: discountValue,
        usage_limit: 1,
        expires_at: expiryDate.toISOString(),
        is_active: true,
        used_count: 0,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error("❌ Error generating scratch coupon:", error);
      return { success: false, error: 'Could not generate coupon.' };
    }

    return { success: true, code, value: discountValue };
  } catch (err) {
    console.error("❌ Exception generating scratch coupon:", err);
    return { success: false, error: 'Server error.' };
  }
}
