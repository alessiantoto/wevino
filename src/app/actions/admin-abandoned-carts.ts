"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { resolveItemImage } from "@/lib/product-images";
import { resend, DEFAULT_FROM_EMAIL } from "@/lib/resend-service";
import { AbandonedCartEmail } from "@/components/email/AbandonedCartEmail";
import { getEmailTemplate } from "@/app/actions/email-templates";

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

function formatRelativeTimeRo(dateString: string): string {
  const now = Date.now();
  const date = new Date(dateString).getTime();
  const diffSec = Math.max(0, Math.floor((now - date) / 1000));

  if (diffSec < 60) return "chiar acum";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `acum ${diffMin} ${diffMin === 1 ? "minut" : "minute"}`;
  
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `acum ${diffHours} ${diffHours === 1 ? "oră" : "ore"}`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    const d = new Date(dateString);
    const timeStr = d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
    return `ieri la ${timeStr}`;
  }
  if (diffDays < 7) return `acum ${diffDays} zile`;
  
  const d = new Date(dateString);
  return d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

/**
 * Încărcarea listei de coșuri abandonate și a statisticilor
 */
export async function getAdminAbandonedCarts(): Promise<{
  carts: AdminAbandonedCart[];
  stats: AbandonedCartsStats;
  couponConfig: AbandonedCartCouponConfig;
}> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    throw new Error("Acces neautorizat.");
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
        .select("id, receipt_url, payment_intent_id, customer_email, customer_phone, total_amount, created_at, status")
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
      throw new Error("Eroare la încărcarea sesiunilor din baza de date.");
    }

    // Coupon configuration
    const activeCoupons = (couponsData || []).map((c: any) => ({
      code: c.code,
      value: Number(c.value) || 0,
      type: c.type || "percentage",
      isActive: Boolean(c.is_active)
    }));

    const selectedCode = setting72h?.value || "PRIMERA5";
    const matchedCoupon = activeCoupons.find(c => c.code === selectedCode) || activeCoupons[0] || {
      code: "PRIMERA5",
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
          ? (item.name?.ro || item.name?.en || "Produs")
          : (item.name || "Produs");

        const variantRaw = item.selectedVariant?.name || item.variant || null;
        const variantStr = typeof variantRaw === "object" && variantRaw !== null
          ? (variantRaw.ro || variantRaw.en || Object.values(variantRaw)[0] || "")
          : (variantRaw || "");

        const realId = item._realId || item.id;
        const isBundle = String(item.id || "").includes("-bundle-") ||
          (name.toLowerCase().includes("pachet") && !name.toLowerCase().includes("1 litru")) ||
          (name.toLowerCase().includes("set") && !name.toLowerCase().includes("1 litru") && !name.toLowerCase().includes("250")) ||
          name.toLowerCase().includes("bundle");

        let image = item.selectedVariant?.image || null;
        if (!image && realId && productMapById[realId]) {
          image = productMapById[realId];
        }
        if (!image && item.slug && productMapBySlug[item.slug]) {
          image = productMapBySlug[item.slug];
        }
        if (!image && item.image) {
          image = typeof item.image === "string" ? item.image.replace(/^https?:\/\/(www\.)?primeratop\.ro/, "") : item.image;
        }
        if (isBundle && (!image || image.includes("bundle"))) {
          if (name.toLowerCase().includes("mediterana")) {
            image = "https://media.primeratop.ro/products/1d836b69-844e-4f20-a46e-fac43187cb09/4sjtskt2rru_1789913841817.webp";
          } else {
            image = "https://media.primeratop.ro/products/main/coperta_gourmet.png";
          }
        }
        if (!image) {
          image = resolveItemImage({ ...item, name, variant: variantStr });
        }

        const isItemPreorder = Boolean(
          item.is_preorder ||
          item.metadata?.is_preorder ||
          String(item.name || "").toLowerCase().includes("precomand") ||
          String(item.badge || "").toLowerCase().includes("precomand")
        );

        let unitPrice = 0;
        if (typeof item.price === "number") {
          unitPrice = item.price;
        } else if (item.price && typeof item.price === "object") {
          unitPrice = Number(item.price.RON) || Number(item.price.EUR) || 0;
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
      const currency = (s.currency || "RON").toUpperCase();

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

      const dateFormatted = sessionDate.toLocaleString("ro-RO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const dateSnippet = s.created_at ? s.created_at.slice(5, 10).replace("-", "") : "0000";
      const idSnippet = s.id ? s.id.slice(0, 4).toUpperCase() : "XXXX";
      const displayId = `AB-${dateSnippet}-${idSnippet}`;

      let checkoutStage = "Coș";
      if (s.line1 || s.city || s.shipping_type) {
        checkoutStage = "Pasul 2 - Metodă Plată";
      } else if (cleanEmail || cleanPhone || s.first_name) {
        checkoutStage = "Pasul 1 - Date Livrare";
      }

      const nameParts = [s.first_name, s.last_name].filter(Boolean);
      const customerName = nameParts.length > 0 
        ? nameParts.join(" ") 
        : (cleanEmail ? cleanEmail.split("@")[0] : "Client Anonim");

      const addressParts = [s.line1, s.line2, s.city, s.state, s.postal_code, s.country].filter(Boolean);
      const fullAddress = addressParts.join(", ");

      const matchedOrderId = matchingOrder 
        ? (matchingOrder.receipt_url?.match(/PRIMERA-[A-Za-z0-9-]+/)?.[0] || matchingOrder.payment_intent_id || matchingOrder.id)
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
        country: s.country || "RO",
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
        relativeTime: formatRelativeTimeRo(s.created_at),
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
    throw new Error(error.message || "Eroare la încărcarea coșurilor abandonate.");
  }
}

/**
 * Salvează cuponul selectat pentru recuperare automată la 3 zile
 */
export async function updateAbandonedCartCouponAction(couponCode: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Neautorizat." };

  try {
    const cleanCode = couponCode.trim().toUpperCase();

    // Verify coupon exists
    const { data: coupon, error: couponError } = await supabaseAdmin
      .from("coupons")
      .select("code, value, type")
      .eq("code", cleanCode)
      .maybeSingle();

    if (couponError || !coupon) {
      throw new Error(`Cuponul ${cleanCode} nu a fost găsit în baza de date.`);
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
    return { success: false, error: error.message || "Eroare la actualizarea cuponului." };
  }
}

/**
 * Curăță produsele din coș pentru a fi afișate impecabil în șablonul de email:
 * - Filtrează metadatele interne (_recoveryMeta)
 * - Rezolvă URL-ul complet al imaginilor (Coperta Gourmet, Mediterana, CDN Supabase)
 * - Asigură denumiri și prețuri corecte
 */
function prepareEmailItems(rawItems: any[]): any[] {
  return (Array.isArray(rawItems) ? rawItems : [])
    .filter((i: any) => i && !i._recoveryMeta && (i.name || i.id || i.slug))
    .map((i: any) => {
      let name = typeof i.name === "object"
        ? (i.name?.ro || i.name?.en || "Produs")
        : (i.name || "Produs");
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

export interface ProcessAbandonedCartsSuccess {
  success: true;
  processed: number;
  emails24hSent: number;
  emails72hSent: number;
  totalSent: number;
  message: string;
}

export type AutomatedAbandonedCartsResult = 
  | ProcessAbandonedCartsSuccess
  | { success: false; error: string };

/**
 * PROCESUL AUTOMAT DE TRIMITERE EMAILURI (Folosit atât de CRON, cât și de butonul din Admin)
 * 
 * Reguli clare de calcul:
 * - Se scanează coșurile din ultimele 14 zile cu status 'initiated'
 * - Dacă au plasat comandă între timp -> se marchează 'recovered' și NU se trimite nimic
 * - Dacă sunt dezabonați -> skip
 * - La >= 24 ore (și < 72 ore): trimite Email 1 (Reminder prietenos fără discount) dacă nu a fost trimis deja
 * - La >= 72 ore (3 zile+): trimite Email 2 (Ultima șansă cu cupon reducere configurat) dacă nu a fost trimis deja
 */
export async function processAbandonedCartsAutomated(): Promise<ProcessAbandonedCartsSuccess> {
  const now = new Date();
  const fourteenDaysAgo = new Date(now.getTime() - (14 * 24 * 60 * 60 * 1000));

  // 1. Fetch active coupon for 72h
  const { data: setting72h } = await supabaseAdmin
    .from("store_settings")
    .select("value")
    .eq("key", "abandoned_72h_coupon")
    .maybeSingle();

  const couponCode72h = setting72h?.value || "PRIMERA5";
  const { data: couponData } = await supabaseAdmin
    .from("coupons")
    .select("value, type")
    .eq("code", couponCode72h)
    .maybeSingle();

  const couponValue72h = couponData?.value ? Number(couponData.value) : 5;

  // 2. Load templates (with bypassAuth=true for cron execution and fallbacks)
  const template24h = (await getEmailTemplate("abandoned_24h", true)) || {
    id: "abandoned_24h",
    name: "Coș Abandonat (24 Ore)",
    subject_ro: "Produsele tale Primera Top sunt încă rezervate!",
    subject_en: "Your Primera Top products are still reserved!",
    heading_ro: "Comanda ta te așteaptă!",
    heading_en: "Your order is waiting for you!",
    body_ro: "Am observat că ai lăsat produse în coș. Stocul este limitat, dar produsele tale sunt încă rezervate.",
    body_en: "We noticed you left items in your cart. Stock is limited, but your items are still reserved.",
    cta_ro: "Finalizează Comanda",
    cta_en: "Complete Order"
  };

  const template72h = (await getEmailTemplate("abandoned_72h", true)) || {
    id: "abandoned_72h",
    name: "Coș Abandonat (72 Ore + Reducere)",
    subject_ro: "Ultima șansă! Ai o reducere specială la coșul tău Primera Top 🎉",
    subject_en: "Last chance! Special discount for your Primera Top cart 🎉",
    heading_ro: "Ofertă Specială Pentru Tine!",
    heading_en: "Special Offer For You!",
    body_ro: "Pentru că ne dorim să te bucuri de produsele noastre, ți-am pregătit un cod de reducere exclusiv aplicabil la finalizarea comenzii.",
    body_en: "Because we want you to enjoy our products, we prepared an exclusive discount code for your order.",
    cta_ro: "Profită de Reducere",
    cta_en: "Claim Discount"
  };

  // 3. Query initiated sessions
  const { data: sessions, error } = await supabaseAdmin
    .from("checkout_sessions")
    .select("*")
    .eq("status", "initiated")
    .gte("created_at", fourteenDaysAgo.toISOString())
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!sessions || sessions.length === 0) {
    return { success: true as const, processed: 0, emails24hSent: 0, emails72hSent: 0, totalSent: 0, message: "Nu există coșuri abandonate eligibile." };
  }

  // 4. Query recent orders for quick matching
  const { data: allOrders } = await supabaseAdmin
    .from("orders")
    .select("customer_email, customer_phone, created_at")
    .gte("created_at", fourteenDaysAgo.toISOString());

  let emails24hSent = 0;
  let emails72hSent = 0;

  for (const session of sessions) {
    if (!session.email) continue;
    const emailObj = session.email.toLowerCase().trim();
    const phoneObj = (session.phone || "").replace(/[^0-9]/g, "");

    // 1. Check if unsubscribed
    const { data: unsubData } = await supabaseAdmin
      .from("unsubscribed_emails")
      .select("marketing")
      .eq("email", emailObj)
      .maybeSingle();

    if (unsubData && unsubData.marketing === false) {
      continue;
    }

    // 2. Check if customer placed an order after session
    const sessionTime = new Date(session.created_at).getTime();
    const hasOrder = (allOrders || []).some((o: any) => {
      const orderTime = new Date(o.created_at).getTime();
      const orderEmail = (o.customer_email || "").trim().toLowerCase();
      const orderPhone = (o.customer_phone || "").replace(/[^0-9]/g, "");

      const emailMatch = emailObj && orderEmail && emailObj === orderEmail;
      const phoneMatch = phoneObj && phoneObj.length >= 8 && orderPhone && orderPhone.includes(phoneObj.slice(-8));

      return (emailMatch || phoneMatch) && (orderTime >= sessionTime - 120000);
    });

    if (hasOrder) {
      // Mark recovered
      await supabaseAdmin
        .from("checkout_sessions")
        .update({ status: "recovered", updated_at: new Date().toISOString() })
        .eq("id", session.id);
      continue;
    }

    // 3. Extract recovery status
    const rawItems = Array.isArray(session.items) ? session.items : [];
    const metaItem = rawItems.find((i: any) => i && i._recoveryMeta);
    const recoveryMeta = { ...(metaItem?._recoveryMeta || {}), ...(session.recovery_emails_sent || {}) };

    const hoursSince = (now.getTime() - sessionTime) / (1000 * 60 * 60);

    let templateToUse = null;
    let emailType: "24h" | "72h" | "" = "";

    // 3 Zile+ (>= 72 ore): Email de reducere
    if (hoursSince >= 72 && !recoveryMeta["72h"]) {
      // Calcul inteligent: Asigură că au trecut cel puțin 24 de ore de la emailul de 24h (dacă a fost trimis),
      // pentru a nu bombarda clientul dacă reminderul de 24h a fost trimis cu întârziere.
      if (recoveryMeta["24h_at"]) {
        const hoursSince24h = (now.getTime() - new Date(recoveryMeta["24h_at"]).getTime()) / (1000 * 60 * 60);
        if (hoursSince24h < 24) {
          continue; // Lasă minim 24h distanță între reminder și reducerea de 3 zile
        }
      }

      templateToUse = template72h;
      emailType = "72h";
    } 
    // 24 Ore+ (între 24h și 72h): Reminder fără reducere
    else if (hoursSince >= 24 && hoursSince < 72 && !recoveryMeta["24h"]) {
      templateToUse = template24h;
      emailType = "24h";
    }

    if (!templateToUse || !emailType) {
      continue; // Nu este încă timpul sau emailul a fost deja trimis
    }

    // Trimite emailul
    const customerName = session.first_name || "Prieten";
    const rawCountry = (session.country || "").trim().toUpperCase();
    const isRo = rawCountry === "RO" || rawCountry === "ROU" || rawCountry === "ROMANIA" || !rawCountry;
    const locale: "ro" | "en" = session.locale === "en" || !isRo ? "en" : "ro";
    const currency = session.currency || "RON";
    const finalCartUrl = locale === "en" 
      ? `https://primeratop.ro/en/checkout?session=${session.id}` 
      : `https://primeratop.ro/checkout?session=${session.id}`;

    const rawSubject = locale === "en" ? templateToUse.subject_en : templateToUse.subject_ro;
    const fallbackSubject = emailType === "72h" 
      ? (locale === "en" ? "Last chance! Special discount for your Primera Top cart 🎉" : "Ultima șansă! Ai o reducere specială la coșul tău Primera Top 🎉")
      : (locale === "en" ? "Your Primera Top products are still reserved!" : "Produsele tale Primera Top sunt încă rezervate!");
    const subject = (rawSubject || fallbackSubject).replace(/\{\{name\}\}/gi, customerName.split(" ")[0]);

    try {
      const emailItems = prepareEmailItems(rawItems);
      await resend.emails.send({
        from: DEFAULT_FROM_EMAIL,
        to: emailObj,
        subject,
        react: AbandonedCartEmail({
          customerName,
          items: emailItems,
          locale,
          cartUrl: finalCartUrl,
          templateData: templateToUse as any,
          userEmail: emailObj,
          couponCode: emailType === "72h" ? couponCode72h : undefined,
          couponValue: emailType === "72h" ? couponValue72h : undefined,
          currency
        }) as any
      });

      // Update sent flag inside items JSONB
      const updatedMeta = {
        ...recoveryMeta,
        [emailType]: true,
        [`${emailType}_at`]: new Date().toISOString()
      };

      const newItems = [
        ...rawItems.filter((i: any) => !i._recoveryMeta),
        { _recoveryMeta: updatedMeta }
      ];

      await supabaseAdmin
        .from("checkout_sessions")
        .update({ 
          items: newItems, 
          updated_at: new Date().toISOString() 
        })
        .eq("id", session.id);

      if (emailType === "24h") emails24hSent++;
      if (emailType === "72h") emails72hSent++;
    } catch (emailErr) {
      console.error(`❌ [AUTOMATED CRON] Failed to send ${emailType} email to ${emailObj}:`, emailErr);
    }
  }

  return {
    success: true as const,
    processed: sessions.length,
    emails24hSent,
    emails72hSent,
    totalSent: emails24hSent + emails72hSent,
    message: `Trimiterea automată a verificat ${sessions.length} coșuri: ${emails24hSent} remindere 24h și ${emails72hSent} oferte 72h transmise.`
  };
}

/**
 * Rulează manual verificarea automată din butonul din Admin
 */
export async function runAutomatedAbandonedCartsAction(): Promise<AutomatedAbandonedCartsResult> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Neautorizat." };

  try {
    const result = await processAbandonedCartsAutomated();
    return result;
  } catch (error: any) {
    console.error("❌ [runAutomatedAbandonedCartsAction] Error:", error);
    return { success: false, error: error.message || "Eroare la rularea automatizării." };
  }
}

export type SingleReminderResult = 
  | { success: true; message: string }
  | { success: false; error: string };

/**
 * Trimite cu un singur click reminderul de 24h
 */
export async function send24hReminderAction(sessionId: string): Promise<SingleReminderResult> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Neautorizat." };

  try {
    const { data: session, error } = await supabaseAdmin
      .from("checkout_sessions")
      .select("*")
      .eq("id", sessionId)
      .single();

    if (error || !session) throw new Error("Coșul nu a fost găsit.");
    if (!session.email) throw new Error("Coșul nu conține o adresă de email.");

    // SAFETY GUARD: Never send abandoned email if customer already placed an order or completed checkout
    if (session.status === "completed" || session.status === "recovered") {
      return { success: false, error: "Clientul a plasat deja comanda! Nu se trimite email de coș abandonat." };
    }

    // Double check orders table directly for this email/phone
    const cleanEmail = session.email.trim().toLowerCase();
    const sessionTime = new Date(session.created_at).getTime();
    const { data: existingOrders } = await supabaseAdmin
      .from("orders")
      .select("id, payment_intent_id, created_at")
      .ilike("customer_email", cleanEmail)
      .gte("created_at", new Date(sessionTime - 120000).toISOString())
      .limit(1);

    if (existingOrders && existingOrders.length > 0) {
      await supabaseAdmin.from("checkout_sessions").update({ status: "recovered" }).eq("id", sessionId);
      const orderIdStr = existingOrders[0].payment_intent_id || existingOrders[0].id;
      return { success: false, error: `Clientul are deja comanda #${orderIdStr} plasată! Emailul a fost anulat automat.` };
    }

    const emailObj = session.email.toLowerCase().trim();
    const template = (await getEmailTemplate("abandoned_24h", true)) || {
      id: "abandoned_24h",
      subject_ro: "Produsele tale Primera Top sunt încă rezervate!",
      subject_en: "Your Primera Top products are still reserved!",
      heading_ro: "Comanda ta te așteaptă!",
      heading_en: "Your order is waiting for you!",
      body_ro: "Am observat că ai lăsat produse în coș. Stocul este limitat, dar produsele tale sunt încă rezervate.",
      body_en: "We noticed you left items in your cart. Stock is limited, but your items are still reserved.",
      cta_ro: "Finalizează Comanda",
      cta_en: "Complete Order"
    };
    const customerName = session.first_name || "Prieten";
    const rawCountry = (session.country || "").trim().toUpperCase();
    const isRo = rawCountry === "RO" || rawCountry === "ROU" || rawCountry === "ROMANIA" || !rawCountry;
    const locale: "ro" | "en" = session.locale === "en" || !isRo ? "en" : "ro";
    const currency = session.currency || "RON";
    const finalCartUrl = locale === "en" 
      ? `https://primeratop.ro/en/checkout?session=${session.id}` 
      : `https://primeratop.ro/checkout?session=${session.id}`;

    const rawSubject = locale === "en" ? template.subject_en : template.subject_ro;
    const fallbackSubject = locale === "en" 
      ? "Your Primera Top products are still reserved!" 
      : "Produsele tale Primera Top sunt încă rezervate!";
    const subject = (rawSubject || fallbackSubject).replace(/\{\{name\}\}/gi, customerName.split(" ")[0]);

    const rawItems = Array.isArray(session.items) ? session.items : [];
    const emailItems = prepareEmailItems(rawItems);

    await resend.emails.send({
      from: DEFAULT_FROM_EMAIL,
      to: emailObj,
      subject,
      react: AbandonedCartEmail({
        customerName,
        items: emailItems,
        locale,
        cartUrl: finalCartUrl,
        templateData: template as any,
        userEmail: emailObj,
        currency
      }) as any
    });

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
      .update({ items: newItems, updated_at: new Date().toISOString() })
      .eq("id", sessionId);

    return { success: true, message: `Emailul de reminder 24h a fost trimis cu succes către ${emailObj}!` };
  } catch (error: any) {
    console.error("❌ [send24hReminderAction] Error:", error);
    return { success: false, error: error.message || "Eroare la trimiterea emailului de 24h." };
  }
}

/**
 * Trimite cu un singur click emailul cu reducere (72h)
 */
export async function send72hCouponAction(sessionId: string, customCouponCode?: string): Promise<SingleReminderResult> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Neautorizat." };

  try {
    const { data: session, error } = await supabaseAdmin
      .from("checkout_sessions")
      .select("*")
      .eq("id", sessionId)
      .single();

    if (error || !session) throw new Error("Coșul nu a fost găsit.");
    if (!session.email) throw new Error("Coșul nu conține o adresă de email.");

    // SAFETY GUARD: Never send abandoned email if customer already placed an order or completed checkout
    if (session.status === "completed" || session.status === "recovered") {
      return { success: false, error: "Clientul a plasat deja comanda! Nu se trimite email de coș abandonat." };
    }

    // Double check orders table directly for this email/phone
    const cleanEmail = session.email.trim().toLowerCase();
    const sessionTime = new Date(session.created_at).getTime();
    const { data: existingOrders } = await supabaseAdmin
      .from("orders")
      .select("id, payment_intent_id, created_at")
      .ilike("customer_email", cleanEmail)
      .gte("created_at", new Date(sessionTime - 120000).toISOString())
      .limit(1);

    if (existingOrders && existingOrders.length > 0) {
      await supabaseAdmin.from("checkout_sessions").update({ status: "recovered" }).eq("id", sessionId);
      const orderIdStr = existingOrders[0].payment_intent_id || existingOrders[0].id;
      return { success: false, error: `Clientul are deja comanda #${orderIdStr} plasată! Emailul a fost anulat automat.` };
    }

    const emailObj = session.email.toLowerCase().trim();

    // Determine coupon
    let couponCode = customCouponCode;
    if (!couponCode) {
      const { data: setting72h } = await supabaseAdmin
        .from("store_settings")
        .select("value")
        .eq("key", "abandoned_72h_coupon")
        .maybeSingle();
      couponCode = setting72h?.value || "PRIMERA5";
    }

    const { data: couponData } = await supabaseAdmin
      .from("coupons")
      .select("value")
      .eq("code", couponCode)
      .maybeSingle();

    const couponValue = couponData?.value ? Number(couponData.value) : 5;

    const template = (await getEmailTemplate("abandoned_72h", true)) || {
      id: "abandoned_72h",
      subject_ro: "Ultima șansă! Ai o reducere specială la coșul tău Primera Top 🎉",
      subject_en: "Last chance! Special discount for your Primera Top cart 🎉",
      heading_ro: "Ofertă Specială Pentru Tine!",
      heading_en: "Special Offer For You!",
      body_ro: "Pentru că ne dorim să te bucuri de produsele noastre, ți-am pregătit un cod de reducere exclusiv aplicabil la finalizarea comenzii.",
      body_en: "Because we want you to enjoy our products, we prepared an exclusive discount code for your order.",
      cta_ro: "Profită de Reducere",
      cta_en: "Claim Discount"
    };
    const customerName = session.first_name || "Prieten";
    const rawCountry = (session.country || "").trim().toUpperCase();
    const isRo = rawCountry === "RO" || rawCountry === "ROU" || rawCountry === "ROMANIA" || !rawCountry;
    const locale: "ro" | "en" = session.locale === "en" || !isRo ? "en" : "ro";
    const currency = session.currency || "RON";
    const finalCartUrl = locale === "en" 
      ? `https://primeratop.ro/en/checkout?session=${session.id}` 
      : `https://primeratop.ro/checkout?session=${session.id}`;

    const rawSubject = locale === "en" ? template.subject_en : template.subject_ro;
    const fallbackSubject = locale === "en" 
      ? "Last chance! Special discount for your Primera Top cart 🎉" 
      : "Ultima șansă! Ai o reducere specială la coșul tău Primera Top 🎉";
    const subject = (rawSubject || fallbackSubject).replace(/\{\{name\}\}/gi, customerName.split(" ")[0]);

    const rawItems = Array.isArray(session.items) ? session.items : [];
    const emailItems = prepareEmailItems(rawItems);

    await resend.emails.send({
      from: DEFAULT_FROM_EMAIL,
      to: emailObj,
      subject,
      react: AbandonedCartEmail({
        customerName,
        items: emailItems,
        locale,
        cartUrl: finalCartUrl,
        templateData: template as any,
        userEmail: emailObj,
        couponCode,
        couponValue,
        currency
      }) as any
    });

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
      .update({ items: newItems, updated_at: new Date().toISOString() })
      .eq("id", sessionId);

    return { success: true, message: `Emailul cu reducerea ${couponCode} (-${couponValue}%) a fost trimis cu succes către ${emailObj}!` };
  } catch (error: any) {
    console.error("❌ [send72hCouponAction] Error:", error);
    return { success: false, error: error.message || "Eroare la trimiterea emailului cu reducere." };
  }
}

/**
 * Șterge o sesiune de coș abandonat
 */
export async function deleteAbandonedCartAction(sessionId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Neautorizat." };

  try {
    const { error } = await supabaseAdmin
      .from("checkout_sessions")
      .delete()
      .eq("id", sessionId);

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error("❌ [deleteAbandonedCartAction] Error:", error);
    return { success: false, error: error.message || "Eroare la ștergerea sesiunii." };
  }
}

/**
 * Șterge în masă sesiuni de coș abandonat
 */
export async function bulkDeleteAbandonedCartsAction(sessionIds: string[]) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Neautorizat." };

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
    return { success: false, error: error.message || "Eroare la ștergerea în masă." };
  }
}

/**
 * Marchează coșul ca recuperat manual
 */
export async function markAbandonedCartRecoveredAction(sessionId: string, isRecovered: boolean) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: "Neautorizat." };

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
    return { success: false, error: error.message || "Eroare la actualizarea statusului." };
  }
}
