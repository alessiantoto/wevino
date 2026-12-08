"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { headers } from "next/headers";
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from "@/lib/ratelimit";
import { verifyScopedToken } from "@/lib/security";

/**
 * TRACK CHECKOUT SESSION (GDPR Compliant)
 * Saves or updates checkout progress when a user moves beyond Step 1.
 */
export async function trackCheckoutSession(data: {
  paymentIntentId?: string | null;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  shippingType?: string;
  carrierId?: string;
  branchId?: string;
  branchName?: string;
  items: any[];
  totalAmount: number;
  currency?: string;
  locale?: string;
}) {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.checkoutUpdate, ip, "checkoutUpdate");
    if (!allowed) {
      return { success: false, error: "Too many requests" };
    }

    if (!data.email) {
      return { success: false, error: "Email is required" };
    }

    const emailClean = data.email.trim().toLowerCase().slice(0, 150);
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(emailClean)) {
      return { success: false, error: "Invalid email" };
    }
    const payload = {
      payment_intent_id: data.paymentIntentId || null,
      email: emailClean,
      first_name: data.firstName ? data.firstName.trim() : null,
      last_name: data.lastName ? data.lastName.trim() : null,
      phone: data.phone ? data.phone.trim() : null,
      line1: data.line1 ? data.line1.trim() : null,
      line2: data.line2?.trim() || null,
      city: data.city ? data.city.trim() : null,
      state: data.state?.trim() || null,
      postal_code: data.postalCode ? data.postalCode.trim() : null,
      country: data.country || "BE",
      shipping_type: data.shippingType || null,
      carrier_id: data.carrierId ? String(data.carrierId) : null,
      branch_id: data.branchId ? String(data.branchId) : null,
      branch_name: data.branchName || null,
      items: data.items || [],
      total_amount: Number(data.totalAmount) || 0,
      currency: data.currency || "EUR",
      locale: ['fr', 'nl', 'en', 'de'].includes(String(data.locale || '').toLowerCase())
        ? String(data.locale).toLowerCase()
        : 'fr',
      status: "initiated",
      updated_at: new Date().toISOString()
    };

    // 1. If we have a paymentIntentId, upsert by payment_intent_id
    if (payload.payment_intent_id) {
      const { data: existing, error: fetchError } = await supabaseAdmin
        .from("checkout_sessions")
        .select("id, status")
        .eq("payment_intent_id", payload.payment_intent_id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      // If the session was already completed, do not revert it to initiated
      if (existing?.status === 'completed') {
        return { success: true, message: "Session already completed" };
      }

      if (existing) {
        const { error: updateError } = await supabaseAdmin
          .from("checkout_sessions")
          .update(payload)
          .eq("id", existing.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabaseAdmin
          .from("checkout_sessions")
          .insert(payload);
        if (insertError) throw insertError;
      }
    } else {
      // 2. Otherwise, upsert by email + status='initiated' to avoid duplicate spamming
      const { data: existing, error: fetchError } = await supabaseAdmin
        .from("checkout_sessions")
        .select("id")
        .eq("email", emailClean)
        .eq("status", "initiated")
        .order("created_at", { ascending: false })
        .limit(1);

      if (fetchError) throw fetchError;

      if (existing && existing.length > 0) {
        const { error: updateError } = await supabaseAdmin
          .from("checkout_sessions")
          .update(payload)
          .eq("id", existing[0].id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabaseAdmin
          .from("checkout_sessions")
          .insert(payload);
        if (insertError) throw insertError;
      }
    }

    return { success: true };
  } catch (error: any) {
    console.error("❌ [trackCheckoutSession] Error:", error.message || error);
    return { success: false, error: error.message || "Internal error saving cart session." };
  }
}

/**
 * CLEAR ABANDONED CHECKOUT SESSION WHEN SHOPPER EMPTIES CART
 * Prevents sending abandoned-cart recovery emails for an intentionally emptied cart.
 */
export async function clearActiveCheckoutSession(email: string) {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.checkoutUpdate, ip, "checkoutUpdate");
    if (!allowed) return { success: false };

    const cleanEmail = String(email || "").trim().toLowerCase().slice(0, 150);
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanEmail)) {
      return { success: false };
    }

    await supabaseAdmin
      .from("checkout_sessions")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("email", cleanEmail)
      .eq("status", "initiated");

    return { success: true };
  } catch {
    return { success: false };
  }
}

/**
 * RESTORE ABANDONED CART SESSION
 * Allows a customer returning via recovery email (even on another device like a mobile phone)
 * to automatically restore their cart items and checkout progress.
 */
export async function restoreAbandonedCartSession(sessionId: string, token?: string) {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.checkoutUpdate, ip, "checkoutUpdate");
    if (!allowed) {
      return { success: false, error: 'Too many requests' };
    }

    if (!sessionId || typeof sessionId !== 'string') {
      return { success: false, error: 'Invalid session ID' };
    }

    const cleanId = sessionId.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId);
    if (!isUuid) {
      return { success: false, error: 'Invalid session format' };
    }

    if (!token || !verifyScopedToken('abandoned-cart', cleanId, token)) {
      return { success: false, error: 'Invalid or expired recovery link' };
    }

    const { data: session, error } = await supabaseAdmin
      .from('checkout_sessions')
      .select('id, items, first_name, last_name, email, phone, line1, line2, city, state, postal_code, country, shipping_type, carrier_id, branch_id, branch_name, currency, status')
      .eq('id', cleanId)
      .maybeSingle();

    if (error || !session) {
      return { success: false, error: 'Session not found' };
    }

    if (session.status === 'completed' || session.status === 'recovered') {
      return { success: false, alreadyCompleted: true, error: 'This order has already been completed.' };
    }

    // Filter out internal metadata items
    const rawItems = Array.isArray(session.items) ? session.items : [];
    const validItems = rawItems.filter((i: any) => i && !i._recoveryMeta && (i.name || i.id || i.slug));

    return {
      success: true,
      items: validItems,
      customer: {
        firstName: session.first_name || '',
        lastName: session.last_name || '',
        email: session.email || '',
        phone: session.phone || '',
        line1: session.line1 || '',
        line2: session.line2 || '',
        city: session.city || '',
        state: session.state || '',
        postalCode: session.postal_code || '',
        country: session.country || 'BE',
        shippingType: session.shipping_type || 'hd',
        carrierId: session.carrier_id || '',
        branchId: session.branch_id || '',
        branchName: session.branch_name || '',
      },
      currency: session.currency || 'EUR'
    };
  } catch (err: any) {
    console.error('Error restoring abandoned cart session:', err);
    return { success: false, error: err.message };
  }
}

