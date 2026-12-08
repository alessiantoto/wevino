import { NextResponse } from "next/server";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getWeVinoFullConfig } from "@/lib/wevino-settings";
import { signScopedToken } from "@/lib/security";
import {
  claimCouponUsage,
  releaseCouponUsage,
  releaseOrderStock,
  reserveOrderStock,
} from "@/lib/wevino-stock-server";
import {
  calculateAuthoritativeOrderTotals,
  generateWeVinoOrderRef,
} from "@/lib/wevino-pricing-server";

export const dynamic = "force-dynamic";

type OrderLang = "fr" | "nl" | "en" | "de";

function escapeHtml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const MOLLIE_ERRORS: Record<
  OrderLang,
  {
    notActivated: string;
    tooManyRequests: string;
    termsRequired: string;
    invalidContact: string;
    invalidAddress: string;
    emptyCart: string;
    invalidTotal: string;
    initFailed: string;
    serverError: string;
  }
> = {
  fr: {
    notActivated: "Paiement en ligne pas encore activé.",
    tooManyRequests: "Trop de demandes. Veuillez réessayer dans quelques minutes.",
    termsRequired: "Confirmation +18 ans et acceptation des conditions requises.",
    invalidContact: "Coordonnées invalides.",
    invalidAddress: "Adresse de livraison invalide.",
    emptyCart: "Votre panier est vide.",
    invalidTotal: "Montant de commande invalide.",
    initFailed: "Impossible d'initier le paiement en ligne.",
    serverError: "Erreur serveur.",
  },
  nl: {
    notActivated: "Online betalingen nog niet geactiveerd.",
    tooManyRequests: "Te veel aanvragen. Probeer het over enkele minuten opnieuw.",
    termsRequired: "Bevestiging 18+ en akkoord met de voorwaarden vereist.",
    invalidContact: "Ongeldige contactgegevens.",
    invalidAddress: "Ongeldig leveringsadres.",
    emptyCart: "Uw winkelmand is leeg.",
    invalidTotal: "Ongeldig bestelbedrag.",
    initFailed: "Kan online betaling niet starten.",
    serverError: "Serverfout.",
  },
  en: {
    notActivated: "Online payments not yet activated.",
    tooManyRequests: "Too many requests. Please try again in a few minutes.",
    termsRequired: "Age 18+ and terms confirmation required.",
    invalidContact: "Invalid contact details.",
    invalidAddress: "Invalid delivery address.",
    emptyCart: "Cart is empty.",
    invalidTotal: "Invalid order total.",
    initFailed: "Unable to initiate online payment.",
    serverError: "Server error.",
  },
  de: {
    notActivated: "Online-Zahlungen sind noch nicht aktiviert.",
    tooManyRequests: "Zu viele Anfragen. Bitte versuchen Sie es in einigen Minuten erneut.",
    termsRequired: "Bestätigung der Volljährigkeit (18+) und AGB erforderlich.",
    invalidContact: "Ungültige Kontaktdaten.",
    invalidAddress: "Ungültige Lieferadresse.",
    emptyCart: "Ihr Warenkorb ist leer.",
    invalidTotal: "Ungültiger Bestellbetrag.",
    initFailed: "Online-Zahlung konnte nicht gestartet werden.",
    serverError: "Serverfehler.",
  },
};

function resolveMollieLocale(lang: OrderLang, country: string): string {
  if (lang === "de") {
    return "de_DE";
  }
  if (lang === "nl") {
    return country.toUpperCase() === "NL" ? "nl_NL" : "nl_BE";
  }
  if (lang === "en") {
    return "en_US";
  }
  return "fr_BE";
}

export async function GET() {
  return NextResponse.json({
    available: Boolean(process.env.MOLLIE_API_KEY?.trim()),
  });
}

export async function POST(req: Request) {
  const apiKey = process.env.MOLLIE_API_KEY?.trim();
  const body = await req.json().catch(() => ({}));
  const lang: OrderLang =
    body.lang === "nl" || body.lang === "en" || body.lang === "de" ? body.lang : "fr";
  const errs = MOLLIE_ERRORS[lang];

  if (!apiKey) {
    return NextResponse.json(
      { error: errs.notActivated },
      { status: 501 }
    );
  }

  try {
    const ip = getClientIp(req);
    const { allowed, retryAfter } = await checkRateLimit(
      rateLimiters.checkout,
      ip,
      "checkout"
    );
    if (!allowed) {
      return NextResponse.json(
        { error: errs.tooManyRequests, retryAfter },
        { status: 429 }
      );
    }

    const rawFirstName = String(body.firstName || "").trim().slice(0, 80);
    const rawLastName = String(body.lastName || "").trim().slice(0, 80);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 150);
    const rawPhone = String(body.phone || "").trim().slice(0, 40);
    const rawCompanyName = String(body.companyName || "").trim().slice(0, 120);
    const rawVatNumber = String(body.vatNumber || "")
      .trim()
      .replace(/\s+/g, " ")
      .toUpperCase()
      .slice(0, 40);
    const receiveMethod = body.receiveMethod === "pickup" ? "pickup" : "delivery";
    const rawCountry = String(body.country || "BE").trim().toUpperCase().slice(0, 10) || "BE";
    const rawStreet = String(body.street || "").trim().slice(0, 180);
    const rawPostalCode = String(body.postalCode || "").trim().slice(0, 20);
    const rawCity = String(body.city || "").trim().slice(0, 80);
    const rawNotes = String(body.notes || "").trim().slice(0, 600);
    const isGift = Boolean(body.isGift);
    const rawGiftMessage = isGift
      ? String(body.giftMessage || "").trim().slice(0, 400)
      : "";
    const requestOwc = Boolean(body.requestOwc);
    const vatMode = body.vatMode === "excl" ? "HTVA" : "TVAC";
    const items = Array.isArray(body.items) ? body.items.slice(0, 100) : [];

    const firstName = escapeHtml(rawFirstName);
    const lastName = escapeHtml(rawLastName);
    const phone = escapeHtml(rawPhone);
    const companyName = escapeHtml(rawCompanyName);
    const vatNumber = escapeHtml(rawVatNumber);
    const country = escapeHtml(rawCountry);
    const street = escapeHtml(rawStreet);
    const postalCode = escapeHtml(rawPostalCode);
    const city = escapeHtml(rawCity);
    const notes = escapeHtml(rawNotes);
    const giftMessage = escapeHtml(rawGiftMessage);

    if (body.acceptedTerms !== true) {
      return NextResponse.json(
        { error: errs.termsRequired },
        { status: 400 }
      );
    }
    if (!rawFirstName || !rawLastName || !email || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
      return NextResponse.json({ error: errs.invalidContact }, { status: 400 });
    }
    if (receiveMethod === "delivery" && (!rawStreet || !rawPostalCode || !rawCity)) {
      return NextResponse.json({ error: errs.invalidAddress }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: errs.emptyCart }, { status: 400 });
    }

    // Authoritative server-side pricing validation (never trust client totalInclEur)
    const rawCouponCode = String(body.couponCode || "").trim().toUpperCase().slice(0, 64);
    let authTotals;
    try {
      authTotals = await calculateAuthoritativeOrderTotals({
        rawItems: items,
        receiveMethod,
        country: rawCountry,
        vatMode,
        couponCode: rawCouponCode || null,
      });
    } catch (pricingErr: unknown) {
      const msg = pricingErr instanceof Error ? pricingErr.message : errs.invalidTotal;
      return NextResponse.json({ error: msg || errs.invalidTotal }, { status: 400 });
    }

    const parcelCount = authTotals.parcelCount;
    const totalInclEur = authTotals.totalInclEur;
    if (totalInclEur <= 0) {
      return NextResponse.json({ error: errs.invalidTotal }, { status: 400 });
    }
    const subtotalFormatted = escapeHtml(authTotals.subtotalFormatted);
    const shippingFormatted = escapeHtml(authTotals.shippingFormatted);
    const vatFormatted = escapeHtml(authTotals.vatFormatted);
    const totalExclFormatted = escapeHtml(authTotals.totalExclFormatted);
    const totalFormatted = escapeHtml(authTotals.totalFormatted);

    const restoredSessionId =
      typeof body.restoredSessionId === "string" ? body.restoredSessionId : null;

    let claimedCoupon = false;
    if (authTotals.couponId) {
      claimedCoupon = await claimCouponUsage(authTotals.couponId);
      if (!claimedCoupon) {
        return NextResponse.json(
          { error: "Discount code usage limit reached or expired." },
          { status: 400 }
        );
      }
    }

    const stockReservation = await reserveOrderStock(authTotals.items);
    if (!stockReservation.ok) {
      if (claimedCoupon && authTotals.couponId) {
        await releaseCouponUsage(authTotals.couponId);
      }
      return NextResponse.json(
        { error: stockReservation.error },
        { status: 409 }
      );
    }

    const rollbackReservation = async () => {
      await Promise.allSettled([
        releaseOrderStock(stockReservation.reserved),
        claimedCoupon && authTotals.couponId
          ? releaseCouponUsage(authTotals.couponId)
          : Promise.resolve(),
      ]);
    };

    const [biz, orderRef] = await Promise.all([
      getWeVinoFullConfig(),
      generateWeVinoOrderRef(),
    ]);
    const fullName = `${rawFirstName} ${rawLastName}`;
    const locale = resolveMollieLocale(lang, rawCountry);
    const descriptionPrefix =
      lang === "de"
        ? `Bestellung ${biz.brandName}`
        : lang === "nl"
        ? `Bestelling ${biz.brandName}`
        : lang === "en"
        ? `${biz.brandName} Order`
        : `Commande ${biz.brandName}`;
    const statusToken = signScopedToken("order-status", orderRef);
    const redirectPath =
      lang === "fr"
        ? `/checkout/success?order=${encodeURIComponent(orderRef)}&st=${encodeURIComponent(statusToken)}`
        : `/${lang}/checkout/success?order=${encodeURIComponent(orderRef)}&st=${encodeURIComponent(statusToken)}`;

    let mollieRes: Response;
    try {
      mollieRes = await fetch("https://api.mollie.com/v2/payments", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: {
            currency: "EUR",
            value: totalInclEur.toFixed(2),
          },
          description: `${descriptionPrefix} ${orderRef}`,
          locale,
          redirectUrl: `${biz.siteUrl}${redirectPath}`,
          webhookUrl: `${biz.siteUrl}/api/wevino-mollie/webhook`,
          metadata: {
            orderRef,
            email,
            fullName,
            lang,
            isGift,
            requestOwc,
            ...(rawGiftMessage ? { giftMessage: rawGiftMessage.slice(0, 200) } : {}),
          },
        }),
      });
    } catch (fetchErr) {
      console.error("Mollie network error:", fetchErr);
      await rollbackReservation();
      return NextResponse.json({ error: errs.initFailed }, { status: 502 });
    }

    const data = await mollieRes.json().catch(() => null);
    const checkoutUrl = data?._links?.checkout?.href;

    if (!mollieRes.ok || !checkoutUrl) {
      console.error("Mollie payment creation error:", mollieRes.status, data);
      await rollbackReservation();
      return NextResponse.json(
        { error: errs.initFailed },
        { status: 502 }
      );
    }

    const receptionTextFr =
      receiveMethod === "pickup"
        ? `Retrait ${biz.city} (Gratuit · sur rendez-vous)`
        : `DPD ${rawCountry} (${parcelCount} colis) — ${rawStreet}, ${rawPostalCode} ${rawCity}`;

    const itemLines = authTotals.items.map((it) => ({
      name: it.name,
      qty: it.quantity,
      lineTotal: it.lineTotalFormatted,
    }));

    const authTotalsSnapshot = {
      subtotalInclEur: authTotals.subtotalInclEur,
      subtotalExclEur: authTotals.subtotalExclEur,
      shippingInclEur: authTotals.shippingInclEur,
      shippingExclEur: authTotals.shippingExclEur,
      discountInclEur: authTotals.discountInclEur,
      discountExclEur: authTotals.discountExclEur,
      couponId: authTotals.couponId,
      couponCode: authTotals.couponCode,
      couponFreeShipping: authTotals.couponFreeShipping,
      totalExclEur: authTotals.totalExclEur,
      vatAmountEur: authTotals.vatAmountEur,
      totalInclEur: authTotals.totalInclEur,
      vatRatePercent: authTotals.vatRatePercent,
      parcelCount: authTotals.parcelCount,
      subtotalFormatted: authTotals.subtotalFormatted,
      discountFormatted: authTotals.discountFormatted,
      shippingFormatted: authTotals.shippingFormatted,
      totalExclFormatted: authTotals.totalExclFormatted,
      vatFormatted: authTotals.vatFormatted,
      totalFormatted: authTotals.totalFormatted,
    };

    const { error: orderErr } = await supabaseAdmin.from("orders").upsert(
      {
        payment_intent_id: orderRef,
        receipt_url: orderRef,
        subtotal: authTotals.subtotalInclEur,
        discount_total: authTotals.discountInclEur,
        coupon_id: authTotals.couponId,
        total_amount: totalInclEur,
        currency: "EUR",
        status: "pending",
        payment_method: "mollie",
        payment_status: "pending",
        shipping_type: receiveMethod === "pickup" ? "pudo" : "hd",
        carrier_id: receiveMethod === "pickup" ? "pickup" : "dpd",
        carrier_metadata: {
          receiveMethod,
          parcelCount,
          vatMode,
          mollie_id: data.id || null,
          stock_reserved: stockReservation.reserved.length > 0,
          stock_released: false,
          coupon_claimed: claimedCoupon,
          restoredSessionId,
          companyName: rawCompanyName || null,
          vatNumber: rawVatNumber || null,
          billingStreet: rawStreet || null,
          billingPostalCode: rawPostalCode || null,
          billingCity: rawCity || null,
          billingCountry: rawCountry || null,
          requestOwc,
          shipping_cost: authTotals.shippingInclEur,
          couponCode: authTotals.couponCode,
          authTotals: authTotalsSnapshot,
        },
        customer_firstname: rawFirstName,
        customer_lastname: rawLastName,
        customer_name: rawCompanyName ? `${rawFirstName} ${rawLastName} (${rawCompanyName})` : `${rawFirstName} ${rawLastName}`,
        customer_email: email,
        customer_phone: rawPhone,
        addr_line1: receiveMethod === "pickup" ? `Retrait ${biz.city}` : rawStreet,
        addr_line2: rawCompanyName || null,
        addr_city: receiveMethod === "pickup" ? biz.city : rawCity,
        addr_zip: receiveMethod === "pickup" ? biz.postalCode : rawPostalCode,
        addr_country: rawCountry || biz.countryCode,
        shipping_amount: authTotals.shippingInclEur,
        gift_packaging: isGift,
        gift_message: rawGiftMessage || null,
        items: authTotals.items.map((it) => ({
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
        notes: rawNotes || null,
        locale: lang,
        metadata: {
          isGift,
          giftMessage: rawGiftMessage,
          requestOwc,
          vatMode,
          parcelCount,
          companyName: rawCompanyName || null,
          vatNumber: rawVatNumber || null,
          billingStreet: rawStreet || null,
          billingPostalCode: rawPostalCode || null,
          billingCity: rawCity || null,
          billingCountry: rawCountry || null,
          mollie_id: data.id || null,
          couponCode: authTotals.couponCode,
        },
      },
      { onConflict: "payment_intent_id" }
    );

    if (orderErr) {
      console.error("WeVino Mollie pending order upsert FAILED:", orderErr);
      await rollbackReservation();
      return NextResponse.json({ error: errs.initFailed }, { status: 500 });
    }

    try {
      await supabaseAdmin.from("contact_messages").insert([
        {
          name: rawCompanyName ? `${fullName} (${rawCompanyName})` : fullName,
          email,
          phone: rawPhone,
          subject: `Mollie Pending ${orderRef}`,
          locale: lang,
          message: [
            `[Commande WeVino ${orderRef} — Paiement en ligne Mollie EN ATTENTE]`,
            `Mollie ID: ${data.id || "-"}`,
            `Langue: ${lang.toUpperCase()}`,
            rawCompanyName ? `Société: ${rawCompanyName}` : "",
            rawVatNumber ? `N° TVA: ${rawVatNumber}` : "",
            `Téléphone: ${rawPhone || "-"}`,
            `Réception: ${receptionTextFr}`,
            `Paiement: Paiement en ligne Mollie (${totalInclEur.toFixed(2)} EUR)`,
            isGift ? "Option Cadeau: OUI (ne pas joindre les prix dans le colis)" : "",
            rawGiftMessage ? `Mot cadeau: ${rawGiftMessage}` : "",
            requestOwc ? "Option OWC: OUI (caisse bois d'origine si dispo 6/12 fl.)" : "",
            `Sous-total (${vatMode}): ${authTotals.subtotalFormatted}`,
            authTotals.discountFormatted
              ? `Remise (${authTotals.couponCode || "promo"}): ${authTotals.discountFormatted}`
              : authTotals.couponCode
              ? `Code promo: ${authTotals.couponCode}`
              : "",
            `Livraison: ${authTotals.shippingFormatted}`,
            `TVA (${authTotals.vatRatePercent}%): ${authTotals.vatFormatted}`,
            `Total HTVA: ${authTotals.totalExclFormatted}`,
            `Total (${vatMode}): ${authTotals.totalFormatted}`,
            rawNotes ? `Remarque: ${rawNotes}` : "",
            "",
            ...itemLines.map((l) => `- ${l.qty}x ${l.name} (${l.lineTotal})`),
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ]);
    } catch (dbErr) {
      console.error("WeVino Mollie contact_messages log error:", dbErr);
    }

    return NextResponse.json({
      checkoutUrl,
      orderRef,
    });
  } catch (err) {
    console.error("WeVino Mollie error:", err);
    return NextResponse.json({ error: errs.serverError }, { status: 500 });
  }
}
