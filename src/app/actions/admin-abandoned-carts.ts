"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { resolveItemImage } from "@/lib/product-images";
import { resend, logEmailToDb } from "@/lib/resend-service";
import { signScopedToken } from "@/lib/security";
import { AbandonedCartEmail } from "@/components/email/AbandonedCartEmail";
import { getEmailTemplateServer } from "@/lib/email-templates-server";
import { runAbandonedCartsCron, type ProcessAbandonedCartsSuccess } from "@/lib/abandoned-carts-runner";
import { ABANDONED_SUBJECTS, resolveEmailLocale, templateText } from "@/lib/email-i18n";
import { formatSenderAddress, getWeVinoFullConfig } from "@/lib/wevino-settings";

export interface AdminAbandonedCartItem {
  id: string;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
  selectedVariant?: string | null;
  isPreorder?: boolean;
}

export interface AdminAbandonedCart {
  id: string;
  displayId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  customer: string;
  address: string;
  city: string;
  state: string;
  country: string;
  shippingType: string;
  carrierId?: string | null;
  branchName?: string | null;
  totalAmount: number;
  currency: string;
  formattedTotal: string;
  items: AdminAbandonedCartItem[];
  itemsCount: number;
  status: "initiated" | "recovered" | "completed";
  isRecovered: boolean;
  isRecentActive: boolean; // Created < 30 min ago
  matchingOrderId?: string | null;
  hasPreorder: boolean;
  checkoutStage: string;
  recoveryEmailsSent: Record<string, boolean>;
  email24hSent: boolean;
  email24hSentAt?: string | null;
  email72hSent: boolean;
  email72hSentAt?: string | null;
  createdAt: string;
  updatedAt: string;
  formattedDate: string;
  relativeTime: string;
}

export interface AbandonedCartsStats {
  totalCount: number;
  abandonedCount: number;
  recoveredCount: number;
  potentialLostRevenue: number;
  recoveredRevenue: number;
  abandonmentRate: number;
  withContactCount: number;
  recentActiveCount: number; // Active < 30 min
  initiatedTodayCount: number; // Initiated today
}

export interface AbandonedCartCouponConfig {
  code: string;
  value: number;
  type: string;
  availableCoupons: Array<{
    code: string;
    value: number;
    type: string;
    isActive: boolean;
  }>;
}

function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const date = new Date(dateString).getTime();
  const diffSec = Math.max(0, Math.floor((now - date) / 1000));

  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} ${diffMin === 1 ? "minute" : "minutes"} ago`;
  
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    const d = new Date(dateString);
    const timeStr = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return `yesterday at ${timeStr}`;
  }
  if (diffDays < 7) return `${diffDays} days ago`;
  
  const d = new Date(dateString);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

/**
 * Load abandoned carts list and summary statistics
 */
export async function getAdminAbandonedCarts(): Promise<{
  carts: AdminAbandonedCart[];
  stats: AbandonedCartsStats;
  couponConfig: AbandonedCartCouponConfig;
}> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    throw new Error("Unauthorized.");
  }

  try {
    const [
      { data: sessions, error: sessionsError },
      { data: orders, error: ordersError },
      { data: dbProducts },
      { data: couponsData },
      { data: setting72h }
    ] = await Promise.all([
      supabaseAdmin
        .from("checkout_sessions")
        .select("*")
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("orders")
        .select("id, receipt_url, payment_intent_id, customer_email, customer_phone, total_amount, created_at, status, payment_method, payment_status")
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("products")
        .select("id, slug, name, main_image"),
      supabaseAdmin
        .from("coupons")
        .select("code, value, type, is_active")
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("store_settings")
        .select("value")
        .eq("key", "abandoned_72h_coupon")
        .maybeSingle()
    ]);

    if (sessionsError) {
      console.error("❌ [ADMIN ABANDONED] Sessions error:", sessionsError);
      throw new Error("Failed to load checkout sessions from database.");
    }

    // Coupon configuration
    const activeCoupons = (couponsData || []).map((c: any) => ({
      code: c.code,
      value: Number(c.value) || 0,
      type: c.type || "percentage",
      isActive: Boolean(c.is_active)
    }));

    const selectedCode = setting72h?.value || "WEVINO5";
    const matchedCoupon = activeCoupons.find(c => c.code === selectedCode) || activeCoupons[0] || {
      code: "WEVINO5",
      value: 5,
      type: "percentage",
      isActive: true
    };

    const couponConfig: AbandonedCartCouponConfig = {
      code: matchedCoupon.code,
      value: matchedCoupon.value,
      type: matchedCoupon.type,
      availableCoupons: activeCoupons
    };

    const productMapById: Record<string, string> = {};
    const productMapBySlug: Record<string, string> = {};
    if (dbProducts) {
      dbProducts.forEach((p: any) => {
        if (p.main_image) {
          if (p.id) productMapById[p.id] = p.main_image;
          if (p.slug) productMapBySlug[p.slug] = p.main_image;
        }
      });
    }

    const allSessions = sessions || [];
    const allOrders = orders || [];
    const nowMs = Date.now();
    const todayStr = new Date().toISOString().split("T")[0];

    let totalPotentialLost = 0;
    let totalRecoveredRevenue = 0;
    let recoveredCount = 0;
    let withContactCount = 0;
    let recentActiveCount = 0;
    let initiatedTodayCount = 0;

    const transformedCarts: AdminAbandonedCart[] = allSessions.map((s: any) => {
      const sessionDate = new Date(s.created_at);
      const sessionTime = sessionDate.getTime();
      const ageMs = nowMs - sessionTime;
      const isRecentActive = ageMs < (30 * 60 * 1000); // Created < 30 minutes ago

      if (isRecentActive) {
        recentActiveCount++;
      }

      const sessionDateStr = s.created_at ? s.created_at.split("T")[0] : "";
      if (sessionDateStr === todayStr) {
        initiatedTodayCount++;
      }

      const cleanEmail = (s.email || "").trim().toLowerCase();
      const cleanPhone = (s.phone || "").replace(/[^0-9]/g, "");

      // Auto-detect if customer completed an order subsequently
      const matchingOrder = allOrders.find((o: any) => {
        const ordStatus = String(o.status || "").toLowerCase();
        const payMethod = String(o.payment_method || "").toLowerCase();
        const payStatus = String(o.payment_status || "").toLowerCase();
        if (ordStatus === "cancelled" || ordStatus === "failed" || ordStatus === "returned") {
          return false;
        }
        if ((payMethod === "mollie" || payMethod === "stripe") && payStatus !== "paid") {
          return false;
        }
        const orderTime = new Date(o.created_at).getTime();
        const orderEmail = (o.customer_email || "").trim().toLowerCase();
        const orderPhone = (o.customer_phone || "").replace(/[^0-9]/g, "");

        const emailMatch = cleanEmail && orderEmail && cleanEmail === orderEmail;
        const phoneMatch = cleanPhone && cleanPhone.length >= 8 && orderPhone && orderPhone.includes(cleanPhone.slice(-8));

        return (emailMatch || phoneMatch) && (orderTime >= sessionTime - 120000);
      });

      const isOrderPlaced = Boolean(matchingOrder);
      const isExplicitRecovered = s.status === "recovered";
      const isCompleted = s.status === "completed";
      // If order was placed or status is recovered/completed -> IT IS RECOVERED / ORDER PLACED!
      const isRecovered = isExplicitRecovered || isOrderPlaced || isCompleted;

      let effectiveStatus: "initiated" | "recovered" | "completed" = "initiated";
      if (isCompleted || isOrderPlaced || isExplicitRecovered) effectiveStatus = "recovered";

      const rawItems = Array.isArray(s.items) ? s.items : [];
      let recoveryEmailsMeta: Record<string, any> = {};

      const cleanItems: AdminAbandonedCartItem[] = [];
      rawItems.forEach((item: any) => {
        if (item && item._recoveryMeta) {
          recoveryEmailsMeta = { ...recoveryEmailsMeta, ...item._recoveryMeta };
          return;
        }

        let name = typeof item.name === "object"
          ? (item.name?.fr || item.name?.en || item.name?.nl || item.name?.de || "Wine")
          : (item.name || "Wine");

        const variantRaw = item.selectedVariant?.name || item.variant || null;
        const variantStr = typeof variantRaw === "object" && variantRaw !== null
          ? (variantRaw.fr || variantRaw.en || Object.values(variantRaw)[0] || "")
          : (variantRaw || "");

        const realId = item._realId || item.id;

        let image = item.selectedVariant?.image || null;
        if (!image && realId && productMapById[realId]) {
          image = productMapById[realId];
        }
        if (!image && item.slug && productMapBySlug[item.slug]) {
          image = productMapBySlug[item.slug];
        }
        if (!image && item.image) {
          image = typeof item.image === "string" ? item.image.replace(/^https?:\/\/(www\.)?wevino\.be/, "") : item.image;
        }
        if (!image) {
          image = resolveItemImage({ ...item, name, variant: variantStr });
        }

        const isItemPreorder = Boolean(
          item.is_preorder ||
          item.metadata?.is_preorder ||
          String(item.name || "").toLowerCase().includes("pre-order") ||
          String(item.badge || "").toLowerCase().includes("pre-order")
        );

        let unitPrice = 0;
        if (typeof item.price === "number") {
          unitPrice = item.price;
        } else if (item.price && typeof item.price === "object") {
          unitPrice = Number(item.price.EUR) || Number(Object.values(item.price)[0]) || 0;
        }

        cleanItems.push({
          id: String(item.id || item.slug || Math.random()),
          name,
          image,
          price: unitPrice,
          quantity: Math.max(1, Number(item.quantity) || 1),
          selectedVariant: variantStr || null,
          isPreorder: isItemPreorder,
        });
      });

      // Also check s.recovery_emails_sent if present in DB
      if (s.recovery_emails_sent) {
        recoveryEmailsMeta = { ...recoveryEmailsMeta, ...s.recovery_emails_sent };
      }

      const email24hSent = Boolean(recoveryEmailsMeta["24h"]);
      const email24hSentAt = recoveryEmailsMeta["24h_at"] || null;
      const email72hSent = Boolean(recoveryEmailsMeta["72h"] || recoveryEmailsMeta["coupon"]);
      const email72hSentAt = recoveryEmailsMeta["72h_at"] || recoveryEmailsMeta["coupon_at"] || null;

      const totalAmount = Number(s.total_amount) || cleanItems.reduce((acc, it) => acc + (it.price * it.quantity), 0);
      const currency = (s.currency || "EUR").toUpperCase();

      if (effectiveStatus === "initiated") {
        totalPotentialLost += totalAmount;
      } else if (effectiveStatus === "recovered") {
        totalRecoveredRevenue += totalAmount;
        recoveredCount++;
      }

      if (cleanEmail || cleanPhone) {
        withContactCount++;
      }

      const hasPreorder = cleanItems.some(i => i.isPreorder);
      const formattedTotal = `${totalAmount.toFixed(2)} ${currency}`;

      const dateFormatted = sessionDate.toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const dateSnippet = s.created_at ? s.created_at.slice(5, 10).replace("-", "") : "0000";
      const idSnippet = s.id ? s.id.slice(0, 4).toUpperCase() : "XXXX";
      const displayId = `AB-${dateSnippet}-${idSnippet}`;

      let checkoutStage = "Cart";
      if (s.line1 || s.city || s.shipping_type) {
        checkoutStage = "Step 2 - Payment Method";
      } else if (cleanEmail || cleanPhone || s.first_name) {
        checkoutStage = "Step 1 - Shipping Details";
      }

      const nameParts = [s.first_name, s.last_name].filter(Boolean);
      const customerName = nameParts.length > 0 
        ? nameParts.join(" ") 
        : (cleanEmail ? cleanEmail.split("@")[0] : "Anonymous Customer");

      const addressParts = [s.line1, s.line2, s.city, s.state, s.postal_code, s.country].filter(Boolean);
      const fullAddress = addressParts.join(", ");

      const matchedOrderId = matchingOrder 
        ? (matchingOrder.receipt_url?.match(/(?:WEVINO|ORD)-[A-Za-z0-9-]+/)?.[0] || matchingOrder.payment_intent_id || matchingOrder.id)
        : null;

      return {
        id: s.id,
        displayId,
        email: cleanEmail,
        phone: s.phone || "",
        firstName: s.first_name || "",
        lastName: s.last_name || "",
        customer: customerName,
        address: fullAddress,
        city: s.city || "",
        state: s.state || "",
        country: s.country || "BE",
        shippingType: s.shipping_type || "hd",
        carrierId: s.carrier_id || null,
        branchName: s.branch_name || null,
        totalAmount,
        currency,
        formattedTotal,
        items: cleanItems,
        itemsCount: cleanItems.reduce((acc, it) => acc + it.quantity, 0),
        status: effectiveStatus,
        isRecovered,
        isRecentActive,
        matchingOrderId: matchedOrderId,
        hasPreorder,
        checkoutStage,
        recoveryEmailsSent: recoveryEmailsMeta,
        email24hSent,
        email24hSentAt,
        email72hSent,
        email72hSentAt,
        createdAt: s.created_at,
        updatedAt: s.updated_at || s.created_at,
        formattedDate: dateFormatted,
        relativeTime: formatRelativeTime(s.created_at),
      };
    });

    const totalCount = transformedCarts.length;
    const abandonedCount = transformedCarts.filter(c => c.status === "initiated").length;
    const totalInitiatedAndOrders = (allOrders.length + abandonedCount) || 1;
    const abandonmentRate = Number(((abandonedCount / totalInitiatedAndOrders) * 100).toFixed(1));

    return {
      carts: transformedCarts,
      stats: {
        totalCount,
        abandonedCount,
        recoveredCount,
        potentialLostRevenue: Number(totalPotentialLost.toFixed(2)),
        recoveredRevenue: Number(totalRecoveredRevenue.toFixed(2)),
        abandonmentRate,
        withContactCount,
        recentActiveCount,
        initiatedTodayCount,
      },
      couponConfig
    };
  } catch (error: any) {
    console.error("❌ [getAdminAbandonedCarts] Error:", error.message || error);
    throw new Error(error.message || "Error loading abandoned carts.");
  }
}

/**
 * Save selected coupon for 72h automated recovery
 */
export async function updateAbandonedCartCouponAction(couponCode: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Unauthorized." };

  try {
    const cleanCode = couponCode.trim().toUpperCase();

    // Verify coupon exists
    const { data: coupon, error: couponError } = await supabaseAdmin
      .from("coupons")
      .select("code, value, type")
      .eq("code", cleanCode)
      .maybeSingle();

    if (couponError || !coupon) {
      throw new Error(`Coupon ${cleanCode} was not found in the database.`);
    }

    // Upsert into store_settings
    const { error: settingError } = await supabaseAdmin
      .from("store_settings")
      .upsert({
        key: "abandoned_72h_coupon",
        value: cleanCode,
        updated_at: new Date().toISOString()
      }, { onConflict: "key" });

    if (settingError) throw settingError;

    return {
      success: true,
      coupon: {
        code: coupon.code,
        value: Number(coupon.value) || 0,
        type: coupon.type || "percentage"
      }
    };
  } catch (error: any) {
    console.error("❌ [updateAbandonedCartCouponAction] Error:", error);
    return { success: false, error: error.message || "Error updating coupon." };
  }
}

/**
 * Clean cart items for display in email templates:
 * - Filters out internal metadata (_recoveryMeta)
 * - Resolves full image URLs
 * - Ensures accurate product names and prices
 */
function prepareEmailItems(rawItems: any[], locale: string = "fr"): any[] {
  const loc = ['fr', 'nl', 'en', 'de'].includes(locale) ? locale : 'fr';
  return (Array.isArray(rawItems) ? rawItems : [])
    .filter((i: any) => i && !i._recoveryMeta && (i.name || i.id || i.slug))
    .map((i: any) => {
      let name = typeof i.name === "object"
        ? (i.name?.[loc] || i.name?.fr || i.name?.en || i.name?.nl || i.name?.de || "Wine")
        : (i.name || "Wine");
      let image = i.image;
      if (!image || !String(image).startsWith("http")) {
        image = resolveItemImage({ ...i, name });
      }
      return {
        ...i,
        name,
        image
      };
    });
}

export type AutomatedAbandonedCartsResult = 
  | ProcessAbandonedCartsSuccess
  | { success: false; error: string };

/**
 * Manually trigger automated recovery from Admin UI
 */
export async function runAutomatedAbandonedCartsAction(): Promise<AutomatedAbandonedCartsResult> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Unauthorized." };

  try {
    const result = await runAbandonedCartsCron();
    return result;
  } catch (error: any) {
    console.error("❌ [runAutomatedAbandonedCartsAction] Error:", error);
    return { success: false, error: error.message || "Error running automated recovery." };
  }
}

export type SingleReminderResult = 
  | { success: true; message: string }
  | { success: false; error: string };

/**
 * Send 24h reminder in one click
 */
export async function send24hReminderAction(sessionId: string): Promise<SingleReminderResult> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Unauthorized." };

  try {
    const { data: session, error } = await supabaseAdmin
      .from("checkout_sessions")
      .select("*")
      .eq("id", sessionId)
      .single();

    if (error || !session) throw new Error("Cart session not found.");
    if (!session.email) throw new Error("Cart session does not contain an email address.");

    // SAFETY GUARD: Never send abandoned email if customer already placed an order or completed checkout
    if (session.status === "completed" || session.status === "recovered") {
      return { success: false, error: "Customer has already placed the order. Abandoned cart email skipped." };
    }

    // Double check orders table and unsubscribed list directly for this email
    const cleanEmail = session.email.trim().toLowerCase();
    const { data: unsubRow } = await supabaseAdmin
      .from("unsubscribed_emails")
      .select("marketing")
      .eq("email", cleanEmail)
      .maybeSingle();
    if (unsubRow && unsubRow.marketing === false) {
      return { success: false, error: "Customer has unsubscribed from marketing emails." };
    }

    const sessionTime = new Date(session.created_at).getTime();
    const { data: recentOrders } = await supabaseAdmin
      .from("orders")
      .select("id, payment_intent_id, created_at, status, payment_method, payment_status")
      .eq("customer_email", cleanEmail)
      .gte("created_at", new Date(sessionTime - 120000).toISOString())
      .limit(10);

    const existingOrder = (recentOrders || []).find((o: any) => {
      const ordStatus = String(o.status || "").toLowerCase();
      const payMethod = String(o.payment_method || "").toLowerCase();
      const payStatus = String(o.payment_status || "").toLowerCase();
      if (ordStatus === "cancelled" || ordStatus === "failed" || ordStatus === "returned") return false;
      if ((payMethod === "mollie" || payMethod === "stripe") && payStatus !== "paid") return false;
      return true;
    });

    if (existingOrder) {
      await supabaseAdmin.from("checkout_sessions").update({ status: "recovered" }).eq("id", sessionId);
      const orderIdStr = existingOrder.payment_intent_id || existingOrder.id;
      return { success: false, error: `Customer already placed order #${orderIdStr}. Email was automatically cancelled.` };
    }

    const rawItems24 = Array.isArray(session.items) ? session.items : [];
    const emailObj = cleanEmail;
    const preCheckItems24 = prepareEmailItems(rawItems24, session.locale || "fr");
    if (preCheckItems24.length === 0) {
      return { success: false, error: "Cart session contains no products to send." };
    }
    const template = (await getEmailTemplateServer("abandoned_24h")) || {
      id: "abandoned_24h",
      subject_fr: "Vos vins WeVino sont toujours réservés !",
      subject_nl: "Uw WeVino-wijnen staan nog voor u gereserveerd!",
      subject_en: "Your WeVino wines are still reserved!",
      subject_de: "Ihre WeVino-Weine sind noch für Sie reserviert!",
      heading_fr: "Votre sélection vous attend !",
      heading_nl: "Uw wijnselectie wacht op u!",
      heading_en: "Your selection is waiting for you!",
      heading_de: "Ihre Weinauswahl wartet auf Sie!",
      body_fr: "Nous avons remarqué que vous avez laissé des bouteilles dans votre panier. Les allocations sont limitées, mais votre sélection est toujours réservée.",
      body_nl: "U heeft nog flessen in uw winkelmandje laten staan. Onze allocaties zijn beperkt, maar uw selectie blijft even gereserveerd.",
      body_en: "We noticed you left bottles in your cart. Allocations are limited, but your selection is still reserved.",
      body_de: "Sie haben noch Flaschen in Ihrem Warenkorb gelassen. Unsere Kontingente sind begrenzt, Ihre Auswahl bleibt jedoch vorerst reserviert.",
      cta_fr: "Finaliser la commande",
      cta_nl: "Bestelling afronden",
      cta_en: "Complete Order",
      cta_de: "Bestellung abschließen"
    };
    const customerName = session.first_name || "Friend";
    const locale = resolveEmailLocale(session.locale);
    const currency = session.currency || "EUR";
    const biz = await getWeVinoFullConfig();
    const siteUrl = biz.siteUrl;
    const sig24 = signScopedToken("abandoned-cart", String(session.id));
    const finalCartUrl = `${siteUrl}/${locale}/checkout?session=${encodeURIComponent(session.id)}&t=${encodeURIComponent(sig24)}`;

    const rawSubject = templateText(template as any, "subject", locale);
    const fallbackSubject = ABANDONED_SUBJECTS.abandoned_24h[locale];
    const subject = (rawSubject || fallbackSubject).replace(/\{\{name\}\}/gi, customerName.split(" ")[0]);

    const rawItems = Array.isArray(session.items) ? session.items : [];
    const emailItems = prepareEmailItems(rawItems, locale);

    const send24 = await resend.emails.send({
      from: formatSenderAddress(biz),
      reply_to: biz.replyToEmail,
      to: emailObj,
      subject,
      react: AbandonedCartEmail({
        customerName,
        items: emailItems,
        locale,
        cartUrl: finalCartUrl,
        templateData: template as any,
        baseUrl: siteUrl,
        userEmail: emailObj,
        currency
      } as any) as any
    });

    if (send24.error) {
      await logEmailToDb(emailObj, subject, "abandoned-24h", "failed", send24.error.message || "Resend error", { sessionId });
      throw new Error(send24.error.message || "Failed to send 24h recovery email.");
    }
    await logEmailToDb(emailObj, subject, "abandoned-24h", "sent", null, { sessionId });

    const metaItem = rawItems.find((i: any) => i && i._recoveryMeta);
    const updatedMeta = {
      ...(metaItem?._recoveryMeta || {}),
      "24h": true,
      "24h_at": new Date().toISOString()
    };

    const newItems = [
      ...rawItems.filter((i: any) => !i._recoveryMeta),
      { _recoveryMeta: updatedMeta }
    ];

    await supabaseAdmin
      .from("checkout_sessions")
      .update({
        recovery_emails_sent: updatedMeta,
        items: newItems,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sessionId);

    return { success: true, message: `24h reminder email successfully sent to ${emailObj}!` };
  } catch (error: any) {
    console.error("❌ [send24hReminderAction] Error:", error);
    return { success: false, error: error.message || "Error sending 24h reminder email." };
  }
}

/**
 * Send 72h discount email in one click
 */
export async function send72hCouponAction(sessionId: string, customCouponCode?: string): Promise<SingleReminderResult> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Unauthorized." };

  try {
    const { data: session, error } = await supabaseAdmin
      .from("checkout_sessions")
      .select("*")
      .eq("id", sessionId)
      .single();

    if (error || !session) throw new Error("Cart session not found.");
    if (!session.email) throw new Error("Cart session does not contain an email address.");

    // SAFETY GUARD: Never send abandoned email if customer already placed an order or completed checkout
    if (session.status === "completed" || session.status === "recovered") {
      return { success: false, error: "Customer has already placed the order. Abandoned cart email skipped." };
    }

    // Double check orders table and unsubscribed list directly for this email
    const cleanEmail = session.email.trim().toLowerCase();
    const { data: unsubRow72 } = await supabaseAdmin
      .from("unsubscribed_emails")
      .select("marketing")
      .eq("email", cleanEmail)
      .maybeSingle();
    if (unsubRow72 && unsubRow72.marketing === false) {
      return { success: false, error: "Customer has unsubscribed from marketing emails." };
    }

    const sessionTime = new Date(session.created_at).getTime();
    const { data: recentOrders72 } = await supabaseAdmin
      .from("orders")
      .select("id, payment_intent_id, created_at, status, payment_method, payment_status")
      .eq("customer_email", cleanEmail)
      .gte("created_at", new Date(sessionTime - 120000).toISOString())
      .limit(10);

    const existingOrder72 = (recentOrders72 || []).find((o: any) => {
      const ordStatus = String(o.status || "").toLowerCase();
      const payMethod = String(o.payment_method || "").toLowerCase();
      const payStatus = String(o.payment_status || "").toLowerCase();
      if (ordStatus === "cancelled" || ordStatus === "failed" || ordStatus === "returned") return false;
      if ((payMethod === "mollie" || payMethod === "stripe") && payStatus !== "paid") return false;
      return true;
    });

    if (existingOrder72) {
      await supabaseAdmin.from("checkout_sessions").update({ status: "recovered" }).eq("id", sessionId);
      const orderIdStr = existingOrder72.payment_intent_id || existingOrder72.id;
      return { success: false, error: `Customer already placed order #${orderIdStr}. Email was automatically cancelled.` };
    }

    const emailObj = cleanEmail;

    // Determine coupon & verify it is active and valid
    let requestedCoupon = customCouponCode;
    if (!requestedCoupon) {
      const { data: setting72h } = await supabaseAdmin
        .from("store_settings")
        .select("value")
        .eq("key", "abandoned_72h_coupon")
        .maybeSingle();
      requestedCoupon = setting72h?.value || "";
    }

    let couponCode: string | undefined;
    let couponValue = 0;
    if (requestedCoupon) {
      const { data: couponData } = await supabaseAdmin
        .from("coupons")
        .select("code, value, is_active, starts_at, expires_at, usage_limit, used_count")
        .ilike("code", String(requestedCoupon).trim())
        .maybeSingle();
      const nowIso = new Date().toISOString();
      const ok =
        Boolean(couponData && couponData.is_active) &&
        (!couponData?.starts_at || new Date(couponData.starts_at).toISOString() <= nowIso) &&
        (!couponData?.expires_at || new Date(couponData.expires_at).toISOString() >= nowIso) &&
        (!couponData?.usage_limit || Number(couponData.used_count ?? 0) < Number(couponData.usage_limit));
      if (ok && couponData) {
        couponCode = couponData.code;
        couponValue = Number(couponData.value) || 0;
      }
    }

    const template = (await getEmailTemplateServer("abandoned_72h")) || {
      id: "abandoned_72h",
      subject_fr: "Dernière chance ! Une remise spéciale sur votre panier WeVino",
      subject_nl: "Laatste kans! Een speciale korting op uw WeVino-mandje",
      subject_en: "Last chance! Special discount for your WeVino cart",
      subject_de: "Letzte Chance! Ein besonderer Vorteil für Ihren WeVino-Warenkorb",
      heading_fr: "Offre spéciale pour vous !",
      heading_nl: "Speciale aanbieding voor u!",
      heading_en: "Special Offer For You!",
      heading_de: "Exklusives Angebot für Sie!",
      body_fr: "Pour que vous puissiez découvrir nos cuvées, nous avons préparé un code promo exclusif applicable lors de votre commande.",
      body_nl: "Om u kennis te laten maken met onze wijnen, hebben wij een exclusieve kortingscode voor uw bestelling klaargezet.",
      body_en: "Because we want you to enjoy our wines, we prepared an exclusive discount code for your order.",
      body_de: "Damit Sie unsere Cuvées entdecken können, haben wir einen exklusiven Vorteilscode für Ihre Bestellung vorbereitet.",
      cta_fr: "Profiter de la remise",
      cta_nl: "Korting gebruiken",
      cta_en: "Claim Discount",
      cta_de: "Vorteil einlösen"
    };
    const customerName = session.first_name || "Friend";
    const locale = resolveEmailLocale(session.locale);
    const currency = session.currency || "EUR";
    const biz = await getWeVinoFullConfig();
    const siteUrl = biz.siteUrl;
    const sig72 = signScopedToken("abandoned-cart", String(session.id));
    const finalCartUrl = `${siteUrl}/${locale}/checkout?session=${encodeURIComponent(session.id)}&t=${encodeURIComponent(sig72)}`;

    const rawSubject = templateText(template as any, "subject", locale);
    const fallbackSubject = ABANDONED_SUBJECTS.abandoned_72h[locale];
    const subject = (rawSubject || fallbackSubject).replace(/\{\{name\}\}/gi, customerName.split(" ")[0]);

    const rawItems = Array.isArray(session.items) ? session.items : [];
    const emailItems = prepareEmailItems(rawItems, locale);

    const send72 = await resend.emails.send({
      from: formatSenderAddress(biz),
      reply_to: biz.replyToEmail,
      to: emailObj,
      subject,
      react: AbandonedCartEmail({
        customerName,
        items: emailItems,
        locale,
        cartUrl: finalCartUrl,
        templateData: template as any,
        baseUrl: siteUrl,
        userEmail: emailObj,
        couponCode,
        couponValue,
        currency
      } as any) as any
    });

    if (send72.error) {
      await logEmailToDb(emailObj, subject, "abandoned-72h", "failed", send72.error.message || "Resend error", { sessionId });
      throw new Error(send72.error.message || "Failed to send 72h recovery email.");
    }
    await logEmailToDb(emailObj, subject, "abandoned-72h", "sent", null, { sessionId, couponCode });

    const metaItem = rawItems.find((i: any) => i && i._recoveryMeta);
    const updatedMeta = {
      ...(metaItem?._recoveryMeta || {}),
      "72h": true,
      "72h_at": new Date().toISOString(),
      couponCode
    };

    const newItems = [
      ...rawItems.filter((i: any) => !i._recoveryMeta),
      { _recoveryMeta: updatedMeta }
    ];

    await supabaseAdmin
      .from("checkout_sessions")
      .update({
        recovery_emails_sent: updatedMeta,
        items: newItems,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sessionId);

    return { success: true, message: `Discount email (${couponCode}, -${couponValue}%) successfully sent to ${emailObj}!` };
  } catch (error: any) {
    console.error("❌ [send72hCouponAction] Error:", error);
    return { success: false, error: error.message || "Error sending discount email." };
  }
}

/**
 * Delete an abandoned cart session
 */
export async function deleteAbandonedCartAction(sessionId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Unauthorized." };

  try {
    const { error } = await supabaseAdmin
      .from("checkout_sessions")
      .delete()
      .eq("id", sessionId);

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error("❌ [deleteAbandonedCartAction] Error:", error);
    return { success: false, error: error.message || "Error deleting session." };
  }
}

/**
 * Bulk delete abandoned cart sessions
 */
export async function bulkDeleteAbandonedCartsAction(sessionIds: string[]) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Unauthorized." };

  try {
    if (!sessionIds.length) return { success: true, count: 0 };

    const { error } = await supabaseAdmin
      .from("checkout_sessions")
      .delete()
      .in("id", sessionIds);

    if (error) throw error;
    return { success: true, count: sessionIds.length };
  } catch (error: any) {
    console.error("❌ [bulkDeleteAbandonedCartsAction] Error:", error);
    return { success: false, error: error.message || "Error during bulk deletion." };
  }
}

/**
 * Manually mark cart as recovered
 */
export async function markAbandonedCartRecoveredAction(sessionId: string, isRecovered: boolean) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Unauthorized." };

  try {
    const newStatus = isRecovered ? "recovered" : "initiated";
    const { error } = await supabaseAdmin
      .from("checkout_sessions")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", sessionId);

    if (error) throw error;
    return { success: true, status: newStatus };
  } catch (error: any) {
    console.error("❌ [markAbandonedCartRecoveredAction] Error:", error);
    return { success: false, error: error.message || "Error updating status." };
  }
}
