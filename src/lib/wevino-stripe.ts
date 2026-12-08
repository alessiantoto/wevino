import Stripe from "stripe";
import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { resend, logEmailToDb } from "@/lib/resend-service";
import { completeCheckoutSession } from "@/lib/checkout-tracking-server";
import { getWeVinoFullConfig } from "@/lib/wevino-settings";
import { formatSenderAddress } from "@/lib/wevino-settings";
import {
  claimCouponUsage,
  releaseCouponUsage,
  releaseOrderStock,
  reserveOrderStock,
  type StockReservationItem,
} from "@/lib/wevino-stock-server";
import {
  calculateAuthoritativeOrderTotals,
  generateWeVinoOrderRef,
} from "@/lib/wevino-pricing-server";
import {
  buildWeVinoCustomerOrderEmail,
  buildWeVinoMerchantOrderEmail,
  formatEurDisplay,
  generateWeVinoOrderPdfBytes,
  resolveOrderLang,
  type WeVinoOrderPdfItem,
} from "@/lib/wevino-invoice-pdf";

let _stripeClient: Stripe | null = null;

export function isStripeConfigured(): boolean {
  const sk = process.env.STRIPE_SECRET_KEY?.trim() || "";
  const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || "";
  return sk.length > 0 && pk.length > 0 && !sk.includes("dummy");
}

export function getStripeClient(): Stripe {
  if (!_stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY?.trim();
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not configured.");
    }
    _stripeClient = new Stripe(key);
  }
  return _stripeClient;
}

export interface BackupStripeSessionInput {
  paymentIntentId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  companyName?: string;
  vatNumber?: string;
  street?: string;
  postalCode?: string;
  city?: string;
  country: string;
  receiveMethod: "delivery" | "pickup";
  vatMode: "incl" | "excl" | "TVAC" | "HTVA";
  isGift?: boolean;
  giftMessage?: string;
  requestOwc?: boolean;
  notes?: string;
  locale: "fr" | "nl" | "en" | "de";
  parcelCount: number;
  couponCode?: string | null;
  restoredSessionId?: string | null;
  items: Array<{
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
  }>;
  authTotals: Record<string, unknown>;
  totalAmountEur: number;
}

/**
 * Persists full checkout + authoritative total snapshot keyed by Stripe `payment_intent_id`
 * in `checkout_sessions`, surviving 500-char Stripe metadata limits and supporting abandoned cart tracking.
 */
export async function backupWeVinoSessionForPI(input: BackupStripeSessionInput): Promise<void> {
  if (!isSupabaseAdminConfigured || !input.paymentIntentId) return;
  try {
    const cleanEmail = input.email.trim().toLowerCase().slice(0, 150) || null;
    const nowIso = new Date().toISOString();

    const metaSnapshot = {
      companyName: input.companyName || null,
      vatNumber: input.vatNumber || null,
      receiveMethod: input.receiveMethod,
      vatMode: input.vatMode === "excl" || input.vatMode === "HTVA" ? "HTVA" : "TVAC",
      isGift: Boolean(input.isGift),
      giftMessage: input.giftMessage || "",
      requestOwc: Boolean(input.requestOwc),
      notes: input.notes || "",
      parcelCount: input.parcelCount,
      couponCode: input.couponCode || null,
      restoredSessionId: input.restoredSessionId || null,
      authTotals: input.authTotals,
    };

    const itemsWithMeta = [
      ...input.items,
      { _stripeOrderMeta: metaSnapshot },
    ];

    const payload = {
      payment_intent_id: input.paymentIntentId,
      email: cleanEmail,
      first_name: input.firstName?.trim() || null,
      last_name: input.lastName?.trim() || null,
      phone: input.phone?.trim() || null,
      line1: input.street?.trim() || null,
      city: input.city?.trim() || null,
      postal_code: input.postalCode?.trim() || null,
      country: input.country || "BE",
      shipping_type: input.receiveMethod === "pickup" ? "pickup" : "hd",
      currency: "EUR",
      locale: input.locale,
      items: itemsWithMeta,
      total_amount: input.totalAmountEur,
      status: "initiated",
      updated_at: nowIso,
    };

    const { data: existingByPi } = await supabaseAdmin
      .from("checkout_sessions")
      .select("id, status")
      .eq("payment_intent_id", input.paymentIntentId)
      .maybeSingle();

    if (existingByPi?.status === "completed") return;

    if (existingByPi) {
      await supabaseAdmin
        .from("checkout_sessions")
        .update(payload)
        .eq("id", existingByPi.id);
      return;
    }

    // If shopper already typed email on Step 1 creating an initiated session, promote that row
    if (cleanEmail) {
      const { data: existingByEmail } = await supabaseAdmin
        .from("checkout_sessions")
        .select("id")
        .eq("email", cleanEmail)
        .eq("status", "initiated")
        .order("created_at", { ascending: false })
        .limit(1);

      if (existingByEmail && existingByEmail.length > 0) {
        await supabaseAdmin
          .from("checkout_sessions")
          .update(payload)
          .eq("id", existingByEmail[0].id);
        return;
      }
    }

    await supabaseAdmin.from("checkout_sessions").insert(payload);
  } catch (err) {
    console.warn("[WEVINO STRIPE] Could not save checkout_sessions backup:", err);
  }
}

export async function getExpandedPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
  const stripe = getStripeClient();
  return stripe.paymentIntents.retrieve(paymentIntentId, {
    expand: ["latest_charge"],
  });
}

export interface EnsureWeVinoStripeOrderResult {
  outcome: "created" | "already_exists";
  orderRef: string;
}

/**
 * Idempotent core invoked by BOTH Stripe Webhook (`payment_intent.succeeded`)
 * AND `/api/wevino-stripe/verify` AND daily reconciliation cron.
 * Guarantees stock deduction, coupon claim, PDF invoice, and localized emails run ONCE.
 */
export async function ensureWeVinoStripeOrderInDb(
  piInput: Stripe.PaymentIntent
): Promise<EnsureWeVinoStripeOrderResult> {
  const pi =
    typeof piInput.latest_charge === "string" || !piInput.latest_charge
      ? await getExpandedPaymentIntent(piInput.id)
      : piInput;

  const charge = typeof pi.latest_charge === "object" && pi.latest_charge ? pi.latest_charge : null;
  const stripeReceiptNumber = charge?.receipt_number || null;
  const stripeChargeId = charge?.id || null;
  const stripeMethod =
    charge?.payment_method_details?.type ||
    (Array.isArray(pi.payment_method_types) ? pi.payment_method_types[0] : "card") ||
    "card";

  // 1. Check if this Stripe PI is already persisted as paid
  const { data: existingByMeta } = await supabaseAdmin
    .from("orders")
    .select("id, payment_intent_id, payment_status, status, carrier_metadata")
    .or(`payment_intent_id.eq.${pi.id},carrier_metadata->>stripe_pi_id.eq.${pi.id}`)
    .limit(1)
    .maybeSingle();

  if (existingByMeta && existingByMeta.payment_status === "paid") {
    const existingRef = String(existingByMeta.payment_intent_id || pi.id);
    // Backfill receipt number / charge id if arrived later
    const cm = (existingByMeta.carrier_metadata || {}) as Record<string, unknown>;
    if (
      (stripeReceiptNumber && !cm.stripe_receipt_number) ||
      (stripeChargeId && !cm.stripe_charge_id)
    ) {
      await supabaseAdmin
        .from("orders")
        .update({
          carrier_metadata: {
            ...cm,
            stripe_pi_id: pi.id,
            ...(stripeChargeId ? { stripe_charge_id: stripeChargeId } : {}),
            ...(stripeReceiptNumber ? { stripe_receipt_number: stripeReceiptNumber } : {}),
          },
        })
        .eq("id", existingByMeta.id);
    }
    return { outcome: "already_exists", orderRef: existingRef };
  }

  // 2. Load snapshot saved in checkout_sessions (primary source of untruncated items/customer info)
  const { data: sessionRow } = await supabaseAdmin
    .from("checkout_sessions")
    .select("*")
    .eq("payment_intent_id", pi.id)
    .maybeSingle();

  const rawSessionItems = Array.isArray(sessionRow?.items) ? sessionRow.items : [];
  const sessionMetaEntry = rawSessionItems.find((i: any) => i && i._stripeOrderMeta);
  const sMeta = (sessionMetaEntry?._stripeOrderMeta || {}) as Record<string, any>;
  const sessionLineItems = rawSessionItems.filter(
    (i: any) => i && !i._stripeOrderMeta && !i._recoveryMeta
  );

  const pmMeta = (pi.metadata || {}) as Record<string, string>;
  const lang = resolveOrderLang(sessionRow?.locale || pmMeta.locale || "fr");
  const biz = await getWeVinoFullConfig();

  const customerEmail = String(
    sessionRow?.email || pi.receipt_email || pmMeta.email || charge?.billing_details?.email || ""
  )
    .trim()
    .toLowerCase();

  const shippingDetails = pi.shipping;
  const fullNameRaw = String(
    `${sessionRow?.first_name || ""} ${sessionRow?.last_name || ""}`.trim() ||
      shippingDetails?.name ||
      pmMeta.fullName ||
      charge?.billing_details?.name ||
      "Client WeVino"
  ).trim();
  const nameParts = fullNameRaw.split(/\s+/);
  const firstName = String(sessionRow?.first_name || nameParts[0] || "Client").trim();
  const lastName = String(
    sessionRow?.last_name || nameParts.slice(1).join(" ") || ""
  ).trim();
  const phone = String(sessionRow?.phone || shippingDetails?.phone || pmMeta.phone || "").trim();

  const companyName = String(sMeta.companyName || pmMeta.companyName || "").trim();
  const vatNumber = String(sMeta.vatNumber || pmMeta.vatNumber || "").trim();
  const receiveMethod: "delivery" | "pickup" =
    sMeta.receiveMethod === "pickup" ||
    sessionRow?.shipping_type === "pickup" ||
    pmMeta.receiveMethod === "pickup"
      ? "pickup"
      : "delivery";

  const billingStreet = String(
    sessionRow?.line1 || shippingDetails?.address?.line1 || pmMeta.street || ""
  ).trim();
  const billingPostalCode = String(
    sessionRow?.postal_code || shippingDetails?.address?.postal_code || pmMeta.postalCode || ""
  ).trim();
  const billingCity = String(
    sessionRow?.city || shippingDetails?.address?.city || pmMeta.city || ""
  ).trim();
  const billingCountry = String(
    sessionRow?.country || shippingDetails?.address?.country || pmMeta.country || "BE"
  )
    .trim()
    .toUpperCase();

  const deliveryStreet = receiveMethod === "pickup" ? `Retrait ${biz.city}` : billingStreet;
  const deliveryPostalCode = receiveMethod === "pickup" ? biz.postalCode : billingPostalCode;
  const deliveryCity = receiveMethod === "pickup" ? biz.city : billingCity;
  const deliveryCountry = receiveMethod === "pickup" ? biz.countryCode : billingCountry;

  const isGift = Boolean(sMeta.isGift ?? (pmMeta.isGift === "yes"));
  const giftMessage = String(sMeta.giftMessage || pmMeta.giftMessage || "").trim();
  const requestOwc = Boolean(sMeta.requestOwc ?? (pmMeta.requestOwc === "yes"));
  const notes = String(sMeta.notes || pmMeta.notes || "").trim();
  const vatMode: "TVAC" | "HTVA" =
    sMeta.vatMode === "HTVA" || sMeta.vatMode === "excl" || pmMeta.vatMode === "HTVA"
      ? "HTVA"
      : "TVAC";

  // Rebuild items + authoritative totals if session snapshot exists or fallback from metadata
  let finalItems: Array<{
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
  }> = [];

  const paidEur = Number(((pi.amount_received || pi.amount || 0) / 100).toFixed(2));
  const vatRatePercent = Number.isFinite(biz.vatRatePercent) ? biz.vatRatePercent : 21;
  const vatDivisor = 1 + vatRatePercent / 100;

  let storedTotals = (sMeta.authTotals || {}) as Record<string, any>;
  let couponId = String(storedTotals.couponId || pmMeta.couponId || "").trim();
  let couponCode = String(sMeta.couponCode || storedTotals.couponCode || pmMeta.couponCode || "").trim();

  if (sessionLineItems.length > 0 && Number(storedTotals.totalInclEur) > 0) {
    finalItems = sessionLineItems.map((it: any) => {
      const qty = Math.max(1, Number(it.quantity) || 1);
      const uIncl = Number(it.unitPriceInclEur ?? it.price ?? 0);
      const lIncl = Number(it.lineInclEur ?? it.lineTotal ?? uIncl * qty);
      const lExcl = Number(it.lineExclEur ?? (lIncl / vatDivisor).toFixed(2));
      const uExcl = Number(it.unitPriceExclEur ?? (lExcl / qty).toFixed(2));
      return {
        id: String(it.id || ""),
        slug: String(it.slug || ""),
        name: String(it.name || "Cuvée"),
        image: typeof it.image === "string" ? it.image : undefined,
        quantity: qty,
        unitPriceInclEur: uIncl,
        unitPriceExclEur: uExcl,
        lineInclEur: lIncl,
        lineExclEur: lExcl,
        lineTotalFormatted:
          String(it.lineTotalFormatted || "") ||
          formatEurDisplay(vatMode === "HTVA" ? lExcl : lIncl),
      };
    });
  } else {
    // Recompute from metadata compact item list (`id:qty,...`)
    const compactRaw = String(pmMeta.items_compact || "");
    const parsedRaw = compactRaw
      .split(",")
      .map((pair) => pair.trim())
      .filter(Boolean)
      .map((pair) => {
        const [id, q] = pair.split(":");
        return { id, quantity: Number(q) || 1 };
      });

    if (parsedRaw.length > 0) {
      const recalculated = await calculateAuthoritativeOrderTotals({
        rawItems: parsedRaw,
        receiveMethod,
        country: billingCountry,
        vatMode,
        couponCode: couponCode || null,
      }).catch(() => null);

      if (recalculated) {
        storedTotals = recalculated as unknown as Record<string, any>;
        couponId = recalculated.couponId || "";
        couponCode = recalculated.couponCode || "";
        finalItems = recalculated.items.map((it) => ({
          id: it.id,
          slug: it.slug,
          name: it.name,
          image: it.image,
          quantity: it.quantity,
          unitPriceInclEur: it.unitPriceInclEur,
          unitPriceExclEur: it.unitPriceExclEur,
          lineInclEur: it.lineInclEur,
          lineExclEur: it.lineExclEur,
          lineTotalFormatted: it.lineTotalFormatted,
        }));
      }
    }
  }

  const subtotalInclEur = Number(storedTotals.subtotalInclEur ?? paidEur);
  const subtotalExclEur = Number(
    storedTotals.subtotalExclEur ?? (subtotalInclEur / vatDivisor).toFixed(2)
  );
  const shippingInclEur = Number(storedTotals.shippingInclEur ?? 0);
  const shippingExclEur = Number(
    storedTotals.shippingExclEur ?? (shippingInclEur / vatDivisor).toFixed(2)
  );
  const discountInclEur = Number(storedTotals.discountInclEur ?? 0);
  const discountExclEur = Number(
    storedTotals.discountExclEur ?? (discountInclEur / vatDivisor).toFixed(2)
  );
  const couponFreeShipping = Boolean(storedTotals.couponFreeShipping);
  const totalInclEur = Number(storedTotals.totalInclEur ?? paidEur);
  const totalExclEur = Number(
    storedTotals.totalExclEur ?? (totalInclEur / vatDivisor).toFixed(2)
  );
  const vatAmountEur = Number(
    storedTotals.vatAmountEur ?? (totalInclEur - totalExclEur).toFixed(2)
  );
  const parcelCount = Math.max(1, Number(storedTotals.parcelCount ?? sMeta.parcelCount ?? 1));

  const subtotalFormatted =
    String(storedTotals.subtotalFormatted || "") ||
    formatEurDisplay(vatMode === "HTVA" ? subtotalExclEur : subtotalInclEur);
  const discountFormatted =
    String(storedTotals.discountFormatted || "") ||
    (discountInclEur > 0
      ? `-${formatEurDisplay(vatMode === "HTVA" ? discountExclEur : discountInclEur)}`
      : "");
  const shippingFormatted =
    String(storedTotals.shippingFormatted || "") ||
    (shippingInclEur === 0
      ? "€0,00"
      : formatEurDisplay(vatMode === "HTVA" ? shippingExclEur : shippingInclEur));
  const totalExclFormatted =
    String(storedTotals.totalExclFormatted || "") || formatEurDisplay(totalExclEur);
  const vatFormatted = String(storedTotals.vatFormatted || "") || formatEurDisplay(vatAmountEur);
  const totalFormatted = String(storedTotals.totalFormatted || "") || formatEurDisplay(totalInclEur);

  // 3. Allocate sequential WV-YYYY-NNNN reference & reserve stock / claim coupon atomically
  const orderRef = await generateWeVinoOrderRef();
  const reserveItems: StockReservationItem[] = finalItems
    .map((it) => ({ id: it.id, name: it.name, quantity: it.quantity }))
    .filter((it) => it.id && it.quantity > 0);

  const stockReservation = await reserveOrderStock(reserveItems);
  const claimedCoupon = couponId ? await claimCouponUsage(couponId) : false;

  const { error: orderErr } = await supabaseAdmin.from("orders").upsert(
    {
      payment_intent_id: orderRef,
      receipt_url: orderRef,
      subtotal: subtotalInclEur,
      discount_total: discountInclEur,
      coupon_id: couponId || null,
      total_amount: totalInclEur,
      currency: "EUR",
      status: "processing",
      payment_method: "stripe",
      payment_status: "paid",
      shipping_type: receiveMethod === "pickup" ? "pudo" : "hd",
      carrier_id: receiveMethod === "pickup" ? "pickup" : "dpd",
      carrier_metadata: {
        receiveMethod,
        parcelCount,
        vatMode,
        stripe_pi_id: pi.id,
        stripe_charge_id: stripeChargeId,
        stripe_receipt_number: stripeReceiptNumber,
        stripe_method: stripeMethod,
        stripe_paid_at: new Date().toISOString(),
        stock_reserved: stockReservation.ok ? stockReservation.reserved.length > 0 : false,
        coupon_claimed: claimedCoupon,
        companyName: companyName || null,
        vatNumber: vatNumber || null,
        billingStreet: billingStreet || null,
        billingPostalCode: billingPostalCode || null,
        billingCity: billingCity || null,
        billingCountry: billingCountry || null,
        requestOwc,
        shipping_cost: shippingInclEur,
        couponCode: couponCode || null,
        authTotals: {
          subtotalInclEur,
          subtotalExclEur,
          shippingInclEur,
          shippingExclEur,
          discountInclEur,
          discountExclEur,
          couponId: couponId || null,
          couponCode: couponCode || null,
          couponFreeShipping,
          totalExclEur,
          vatAmountEur,
          totalInclEur,
          vatRatePercent,
          parcelCount,
          subtotalFormatted,
          discountFormatted,
          shippingFormatted,
          totalExclFormatted,
          vatFormatted,
          totalFormatted,
        },
      },
      customer_firstname: firstName,
      customer_lastname: lastName,
      customer_name: companyName ? `${firstName} ${lastName} (${companyName})` : `${firstName} ${lastName}`,
      customer_email: customerEmail || "client@wevino.be",
      customer_phone: phone || null,
      addr_line1: deliveryStreet || billingStreet,
      addr_line2: companyName || null,
      addr_city: deliveryCity || billingCity,
      addr_zip: deliveryPostalCode || billingPostalCode,
      addr_country: deliveryCountry || "BE",
      shipping_amount: shippingInclEur,
      gift_packaging: isGift,
      gift_message: giftMessage || null,
      items: finalItems.map((it) => ({
        id: it.id,
        slug: it.slug,
        name: it.name,
        image: it.image || null,
        quantity: it.quantity,
        price: it.unitPriceInclEur,
        unitPriceInclEur: it.unitPriceInclEur,
        unitPriceExclEur: it.unitPriceExclEur,
        lineTotal: it.lineInclEur,
        lineInclEur: it.lineInclEur,
        lineExclEur: it.lineExclEur,
        lineTotalFormatted: it.lineTotalFormatted,
      })),
      notes: notes || null,
      locale: lang,
      email_sent_at: new Date().toISOString(),
      metadata: {
        isGift,
        giftMessage,
        requestOwc,
        vatMode,
        parcelCount,
        companyName: companyName || null,
        vatNumber: vatNumber || null,
        billingStreet: billingStreet || null,
        billingPostalCode: billingPostalCode || null,
        billingCity: billingCity || null,
        billingCountry: billingCountry || null,
        stripe_pi_id: pi.id,
        stripe_method: stripeMethod,
        couponCode: couponCode || null,
      },
    },
    { onConflict: "payment_intent_id" }
  );

  if (orderErr) {
    console.error("[WEVINO STRIPE] Failed inserting order row:", orderErr);
    if (stockReservation.ok && stockReservation.reserved.length > 0) {
      await releaseOrderStock(stockReservation.reserved);
    }
    if (claimedCoupon && couponId) {
      await releaseCouponUsage(couponId);
    }
    throw new Error(`Order upsert failed: ${orderErr.message}`);
  }

  // 4. Generate legal PDF & send customer + merchant emails
  const pdfItems: WeVinoOrderPdfItem[] = finalItems.map((it) => ({
    name: it.name,
    quantity: it.quantity,
    unitPriceInclEur: it.unitPriceInclEur,
    unitPriceExclEur: it.unitPriceExclEur,
    lineInclEur: it.lineInclEur,
    lineExclEur: it.lineExclEur,
    vatRatePercent,
  }));

  let pdfBytes: Uint8Array | null = null;
  try {
    pdfBytes = await generateWeVinoOrderPdfBytes({
      orderRef,
      lang,
      dateIso: new Date().toISOString(),
      firstName,
      lastName,
      email: customerEmail,
      phone,
      companyName,
      vatNumber,
      receiveMethod,
      country: billingCountry,
      street: billingStreet,
      postalCode: billingPostalCode,
      city: billingCity,
      deliveryCountry,
      deliveryStreet,
      deliveryPostalCode,
      deliveryCity,
      parcelCount,
      paymentMethod: "online",
      paymentStatus: "paid",
      molliePaymentId: pi.id,
      mollieMethod: `Stripe (${stripeMethod})`,
      vatMode,
      vatRatePercent,
      subtotalInclEur,
      subtotalExclEur,
      shippingInclEur,
      shippingExclEur,
      discountInclEur,
      discountExclEur,
      couponCode: couponCode || undefined,
      couponFreeShipping,
      totalExclEur,
      vatAmountEur,
      totalInclEur,
      subtotalFormatted,
      shippingFormatted,
      totalExclFormatted,
      vatFormatted,
      totalFormatted,
      isGift,
      giftMessage,
      requestOwc,
      notes,
      bceNumber: biz.bceNumber,
      iban: biz.sepaIban || undefined,
      bic: biz.sepaBic || undefined,
      beneficiary: biz.sepaBeneficiary || undefined,
      brandName: biz.brandName,
      founderName: biz.founderName,
      merchantStreet: biz.street,
      merchantPostalCode: biz.postalCode,
      merchantCity: biz.city,
      merchantCountry: biz.country,
      contactEmail: biz.contactEmail,
      merchantPhone: biz.phone,
      siteUrl: biz.siteUrl,
      items: pdfItems,
    });
  } catch (pdfErr) {
    console.error("[WEVINO STRIPE] PDF generation error:", pdfErr);
  }

  const pdfBuffer = pdfBytes ? Buffer.from(pdfBytes) : null;
  const pdfAttachments = pdfBuffer
    ? [{ filename: `WeVino-${orderRef}.pdf`, content: pdfBuffer }]
    : undefined;

  const emailPayload = {
    stage: "paid_mollie" as const,
    orderRef,
    lang,
    biz,
    firstName,
    lastName,
    email: customerEmail,
    phone,
    companyName,
    vatNumber,
    street: billingStreet,
    postalCode: billingPostalCode,
    city: billingCity,
    country: billingCountry,
    receiveMethod,
    parcelCount,
    paymentMethod: "online" as const,
    molliePaymentId: pi.id,
    mollieMethod: `Stripe (${stripeMethod})`,
    vatMode,
    isGift,
    giftMessage,
    requestOwc,
    notes,
    items: finalItems.map((it) => ({
      name: it.name,
      quantity: it.quantity,
      lineTotalFormatted: it.lineTotalFormatted,
    })),
    subtotalFormatted,
    discountFormatted: discountFormatted || undefined,
    couponCode: couponCode || undefined,
    shippingFormatted,
    totalExclFormatted,
    vatFormatted,
    totalFormatted,
  };

  const customerMail = buildWeVinoCustomerOrderEmail(emailPayload);
  const merchantMail = buildWeVinoMerchantOrderEmail(emailPayload);

  const postPaidTasks: Promise<unknown>[] = [
    supabaseAdmin.from("contact_messages").insert([
      {
        name: companyName ? `${firstName} ${lastName} (${companyName})` : `${firstName} ${lastName}`,
        email: customerEmail || biz.fromEmail,
        phone,
        subject: `Stripe Paid ${orderRef}`,
        locale: lang,
        message: [
          `[Stripe PAID ${orderRef}]`,
          `PaymentIntent: ${pi.id}`,
          `Method: Stripe (${stripeMethod})`,
          `Amount: €${totalInclEur.toFixed(2)}`,
          couponCode ? `Code promo: ${couponCode}${discountFormatted ? ` (${discountFormatted})` : ""}` : "",
          companyName ? `Société: ${companyName}` : "",
          vatNumber ? `N° TVA: ${vatNumber}` : "",
          isGift ? "Option Cadeau: OUI (ne pas joindre les prix)" : "",
          giftMessage ? `Mot cadeau: ${giftMessage}` : "",
          requestOwc ? "Option OWC: OUI (caisse bois d'origine)" : "",
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ]) as unknown as Promise<unknown>,
    customerEmail
      ? resend.emails
          .send({
            from: formatSenderAddress(biz, "Commandes"),
            to: [customerEmail],
            reply_to: biz.replyToEmail,
            subject: customerMail.subject,
            attachments: pdfAttachments,
            html: customerMail.html,
          })
          .then(async (res) => {
            if (res.error) {
              await logEmailToDb(
                customerEmail,
                customerMail.subject,
                "order-confirmation",
                "failed",
                res.error.message || "Resend error",
                { orderRef, stripePiId: pi.id }
              );
            } else {
              await logEmailToDb(customerEmail, customerMail.subject, "order-confirmation", "sent", null, {
                orderRef,
                stripePiId: pi.id,
              });
            }
          })
      : Promise.resolve(),
    resend.emails
      .send({
        from: formatSenderAddress(biz, "Commandes"),
        to: [biz.notificationEmail],
        reply_to: customerEmail || biz.replyToEmail,
        subject: merchantMail.subject,
        attachments: pdfAttachments,
        html: merchantMail.html,
      })
      .then((res) => {
        if (res.error) console.error("[WEVINO STRIPE] Merchant email rejected:", res.error);
      }),
    completeCheckoutSession(pi.id, customerEmail || undefined, sMeta.restoredSessionId || null).catch(
      () => {}
    ),
  ];

  await Promise.allSettled(postPaidTasks);
  return { outcome: "created", orderRef };
}

/**
 * Daily cron safety net matching vladtren: catches any succeeded Stripe PaymentIntent
 * that wasn't persisted due to closed tab or transient network failure.
 */
export async function reconcileRecentWeVinoStripeOrders(options?: {
  daysBack?: number;
  limit?: number;
}): Promise<{ checked: number; imported: number; errors: number }> {
  if (!isStripeConfigured() || !isSupabaseAdminConfigured) {
    return { checked: 0, imported: 0, errors: 0 };
  }

  const daysBack = options?.daysBack ?? 7;
  const limit = Math.min(100, options?.limit ?? 50);
  const gteUnix = Math.floor((Date.now() - daysBack * 24 * 60 * 60 * 1000) / 1000);

  const stripe = getStripeClient();
  const list = await stripe.paymentIntents.list({
    created: { gte: gteUnix },
    limit,
    expand: ["data.latest_charge"],
  });

  let checked = 0;
  let imported = 0;
  let errors = 0;

  for (const pi of list.data) {
    if (pi.status !== "succeeded" || pi.currency.toLowerCase() !== "eur") continue;
    checked++;
    try {
      const res = await ensureWeVinoStripeOrderInDb(pi);
      if (res.outcome === "created") imported++;
    } catch (err) {
      errors++;
      console.error(`[WEVINO STRIPE RECONCILE] Failed PI ${pi.id}:`, err);
    }
  }

  return { checked, imported, errors };
}
