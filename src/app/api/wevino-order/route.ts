import { NextResponse } from "next/server";
import { resend, logEmailToDb } from "@/lib/resend-service";
import { completeCheckoutSession } from "@/lib/checkout-tracking-server";
import {
  claimCouponUsage,
  releaseCouponUsage,
  releaseOrderStock,
  reserveOrderStock,
} from "@/lib/wevino-stock-server";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { generateEpcSepaQrDataUrl } from "@/lib/epc-qr";
import {
  buildWeVinoCustomerOrderEmail,
  buildWeVinoMerchantOrderEmail,
  generateWeVinoOrderPdfBytes,
  resolveOrderLang,
  toBase64,
  type WeVinoOrderLang,
} from "@/lib/wevino-invoice-pdf";
import { formatSenderAddress, getWeVinoFullConfig } from "@/lib/wevino-settings";
import {
  calculateAuthoritativeOrderTotals,
  generateWeVinoOrderRef,
} from "@/lib/wevino-pricing-server";

const VALIDATION_ERRORS: Record<
  WeVinoOrderLang,
  {
    tooManyRequests: string;
    termsRequired: string;
    invalidContact: string;
    invalidAddress: string;
    emptyCart: string;
    serverError: string;
  }
> = {
  fr: {
    tooManyRequests: "Trop de demandes. Veuillez réessayer dans quelques minutes.",
    termsRequired: "Confirmation +18 ans et acceptation des conditions requises.",
    invalidContact: "Coordonnées invalides.",
    invalidAddress: "Adresse de livraison invalide.",
    emptyCart: "Votre panier est vide.",
    serverError: "Erreur serveur.",
  },
  nl: {
    tooManyRequests: "Te veel aanvragen. Probeer het over enkele minuten opnieuw.",
    termsRequired: "Bevestiging 18+ en akkoord met de voorwaarden vereist.",
    invalidContact: "Ongeldige contactgegevens.",
    invalidAddress: "Ongeldig leveringsadres.",
    emptyCart: "Uw winkelmand is leeg.",
    serverError: "Serverfout.",
  },
  en: {
    tooManyRequests: "Too many requests. Please try again in a few minutes.",
    termsRequired: "Age 18+ and terms confirmation required.",
    invalidContact: "Invalid contact details.",
    invalidAddress: "Invalid delivery address.",
    emptyCart: "Cart is empty.",
    serverError: "Server error.",
  },
  de: {
    tooManyRequests: "Zu viele Anfragen. Bitte versuchen Sie es in einigen Minuten erneut.",
    termsRequired: "Bestätigung der Volljährigkeit (18+) und AGB erforderlich.",
    invalidContact: "Ungültige Kontaktdaten.",
    invalidAddress: "Ungültige Lieferadresse.",
    emptyCart: "Ihr Warenkorb ist leer.",
    serverError: "Serverfehler.",
  },
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const lang = resolveOrderLang(body.lang);
    const errs = VALIDATION_ERRORS[lang];

    const ip = getClientIp(req);
    const { allowed, retryAfter } = await checkRateLimit(
      rateLimiters.checkout,
      ip,
      "wevino-order"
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
    const receiveMethod: "delivery" | "pickup" = body.receiveMethod === "pickup" ? "pickup" : "delivery";
    const rawCountry = String(body.country || "BE").trim().toUpperCase().slice(0, 10) || "BE";
    const rawStreet = String(body.street || "").trim().slice(0, 180);
    const rawPostalCode = String(body.postalCode || "").trim().slice(0, 20);
    const rawCity = String(body.city || "").trim().slice(0, 80);
    const paymentMethod: "sepa" | "pickup_pay" =
      receiveMethod === "pickup" && body.paymentMethod === "pickup_pay"
        ? "pickup_pay"
        : "sepa";
    const rawNotes = String(body.notes || "").trim().slice(0, 600);
    const isGift = Boolean(body.isGift);
    const rawGiftMessage = isGift ? String(body.giftMessage || "").trim().slice(0, 400) : "";
    const requestOwc = Boolean(body.requestOwc);

    const vatMode = body.vatMode === "excl" ? "HTVA" : "TVAC";
    const items = Array.isArray(body.items) ? body.items.slice(0, 100) : [];

    if (body.acceptedTerms !== true) {
      return NextResponse.json({ error: errs.termsRequired }, { status: 400 });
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

    // Authoritative server-side pricing calculation (anti-tampering)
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
      const msg = pricingErr instanceof Error ? pricingErr.message : errs.emptyCart;
      return NextResponse.json(
        { error: msg || errs.emptyCart },
        { status: 400 }
      );
    }

    const parcelCount = authTotals.parcelCount;
    const totalInclEur = authTotals.totalInclEur;

    const [biz, orderRef] = await Promise.all([
      getWeVinoFullConfig(),
      generateWeVinoOrderRef(),
    ]);

    const wevinoIban = biz.sepaIban;
    const wevinoBic = biz.sepaBic;
    const wevinoBeneficiary = biz.sepaBeneficiary;
    const sepaConfigured = Boolean(wevinoIban && wevinoBeneficiary);

    let sepaQrDataUrl: string | null = null;
    if (paymentMethod === "sepa" && sepaConfigured && totalInclEur > 0) {
      sepaQrDataUrl = await generateEpcSepaQrDataUrl({
        iban: wevinoIban,
        bic: wevinoBic,
        beneficiary: wevinoBeneficiary,
        amountEur: totalInclEur,
        reference: orderRef,
        remittanceText: `${biz.brandName} ${orderRef}`,
      });
    }

    // Generate Belgian Legal Proforma / Order Confirmation PDF (non-blocking if PDF generation fails)
    let pdfBytes: Uint8Array | null = null;
    try {
      pdfBytes = await generateWeVinoOrderPdfBytes({
        orderRef,
        lang,
        firstName: rawFirstName,
        lastName: rawLastName,
        email,
        phone: rawPhone,
        companyName: rawCompanyName,
        vatNumber: rawVatNumber,
        receiveMethod,
        country: rawCountry,
        street: rawStreet,
        postalCode: rawPostalCode,
        city: rawCity,
        parcelCount,
        paymentMethod,
        paymentStatus: "pending",
        vatMode,
        vatRatePercent: authTotals.vatRatePercent,
        subtotalInclEur: authTotals.subtotalInclEur,
        subtotalExclEur: authTotals.subtotalExclEur,
        shippingInclEur: authTotals.shippingInclEur,
        shippingExclEur: authTotals.shippingExclEur,
        discountInclEur: authTotals.discountInclEur,
        discountExclEur: authTotals.discountExclEur,
        couponCode: authTotals.couponCode || undefined,
        couponFreeShipping: authTotals.couponFreeShipping,
        totalExclEur: authTotals.totalExclEur,
        vatAmountEur: authTotals.vatAmountEur,
        totalInclEur,
        subtotalFormatted: authTotals.subtotalFormatted,
        shippingFormatted: authTotals.shippingFormatted,
        totalExclFormatted: authTotals.totalExclFormatted,
        vatFormatted: authTotals.vatFormatted,
        totalFormatted: authTotals.totalFormatted,
        isGift,
        giftMessage: rawGiftMessage,
        requestOwc,
        notes: rawNotes,
        bceNumber: biz.bceNumber,
        iban: wevinoIban || undefined,
        bic: wevinoBic || undefined,
        beneficiary: wevinoBeneficiary || undefined,
        brandName: biz.brandName,
        founderName: biz.founderName,
        merchantStreet: biz.street,
        merchantPostalCode: biz.postalCode,
        merchantCity: biz.city,
        merchantCountry: biz.country,
        contactEmail: biz.contactEmail,
        merchantPhone: biz.phone,
        siteUrl: biz.siteUrl,
        items: authTotals.items.map((it) => ({
          name: it.name,
          quantity: it.quantity,
          unitPriceInclEur: it.unitPriceInclEur,
          unitPriceExclEur: it.unitPriceExclEur,
          lineInclEur: it.lineInclEur,
          lineExclEur: it.lineExclEur,
          vatRatePercent: authTotals.vatRatePercent,
          lineTotal: it.lineTotalFormatted,
        })),
      });
    } catch (pdfErr) {
      console.error("WeVino PDF generation error:", pdfErr);
    }

    const pdfBuffer = pdfBytes ? Buffer.from(pdfBytes) : null;
    const pdfBase64 = pdfBytes ? toBase64(pdfBytes) : null;
    const pdfAttachments = pdfBuffer
      ? [{ filename: `WeVino-${orderRef}.pdf`, content: pdfBuffer }]
      : undefined;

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

    const rollbackInventoryAndCoupon = async () => {
      await Promise.allSettled([
        releaseOrderStock(stockReservation.reserved),
        claimedCoupon && authTotals.couponId
          ? releaseCouponUsage(authTotals.couponId)
          : Promise.resolve(),
      ]);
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
        payment_method: paymentMethod,
        payment_status: "pending",
        shipping_type: receiveMethod === "pickup" ? "pudo" : "hd",
        carrier_id: receiveMethod === "pickup" ? "pickup" : "dpd",
        carrier_metadata: {
          receiveMethod,
          parcelCount,
          vatMode,
          stock_reserved: stockReservation.reserved.length > 0,
          coupon_claimed: claimedCoupon,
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
        customer_name: rawCompanyName
          ? `${rawFirstName} ${rawLastName} (${rawCompanyName})`
          : `${rawFirstName} ${rawLastName}`,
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
          couponCode: authTotals.couponCode,
        },
      },
      { onConflict: "payment_intent_id" }
    );

    if (orderErr) {
      console.error("WeVino order upsert FAILED:", orderErr);
      await rollbackInventoryAndCoupon();
      return NextResponse.json({ error: errs.serverError }, { status: 500 });
    }

    try {
      await supabaseAdmin.from("contact_messages").insert([
        {
          name: rawCompanyName
            ? `${rawFirstName} ${rawLastName} (${rawCompanyName})`
            : `${rawFirstName} ${rawLastName}`,
          email,
          phone: rawPhone,
          subject: `Commande WeVino ${orderRef}`,
          locale: lang,
          message: [
            `[Commande WeVino ${orderRef}]`,
            `Langue: ${lang.toUpperCase()}`,
            rawCompanyName ? `Société: ${rawCompanyName}` : "",
            rawVatNumber ? `N° TVA: ${rawVatNumber}` : "",
            rawStreet ? `Adresse facturation: ${rawStreet}, ${rawPostalCode} ${rawCity} (${rawCountry})` : "",
            `Téléphone: ${rawPhone || "-"}`,
            `Réception: ${
              receiveMethod === "pickup"
                ? `Retrait ${biz.city}`
                : `DPD ${rawCountry} (${parcelCount} colis) - ${rawStreet}, ${rawPostalCode} ${rawCity}`
            }`,
            `Paiement: ${paymentMethod}`,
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
            ...authTotals.items.map((l) => `- ${l.quantity}x ${l.name} (${l.lineTotalFormatted})`),
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ]);
    } catch (dbErr) {
      console.error("WeVino order contact_messages log error:", dbErr);
    }

    const emailInput = {
      stage: "pending_order" as const,
      orderRef,
      lang,
      biz,
      firstName: rawFirstName,
      lastName: rawLastName,
      email,
      phone: rawPhone,
      companyName: rawCompanyName,
      vatNumber: rawVatNumber,
      street: rawStreet,
      postalCode: rawPostalCode,
      city: rawCity,
      country: rawCountry,
      receiveMethod,
      parcelCount,
      paymentMethod,
      vatMode: vatMode as "TVAC" | "HTVA",
      isGift,
      giftMessage: rawGiftMessage,
      requestOwc,
      notes: rawNotes,
      items: authTotals.items.map((it) => ({
        name: it.name,
        quantity: it.quantity,
        lineTotalFormatted: it.lineTotalFormatted,
      })),
      subtotalFormatted: authTotals.subtotalFormatted,
      discountFormatted: authTotals.discountFormatted || undefined,
      couponCode: authTotals.couponCode || undefined,
      shippingFormatted: authTotals.shippingFormatted,
      totalExclFormatted: authTotals.totalExclFormatted,
      vatFormatted: authTotals.vatFormatted,
      totalFormatted: authTotals.totalFormatted,
    };

    const merchantMail = buildWeVinoMerchantOrderEmail(emailInput);
    const customerMail = buildWeVinoCustomerOrderEmail(emailInput);

    // 1. Merchant notification email
    try {
      const merchantRes = await resend.emails.send({
        from: formatSenderAddress(biz, "Commandes"),
        to: [biz.notificationEmail],
        reply_to: email,
        subject: merchantMail.subject,
        attachments: pdfAttachments,
        html: merchantMail.html,
      });
      if (merchantRes.error) {
        console.error("WeVino merchant order email rejected:", merchantRes.error);
      }
    } catch (mailErr) {
      console.error("WeVino merchant order email error:", mailErr);
    }

    // 2. Customer confirmation email (localized FR / NL / EN / DE)
    try {
      const customerRes = await resend.emails.send({
        from: formatSenderAddress(biz, "Commandes"),
        to: [email],
        reply_to: biz.replyToEmail,
        subject: customerMail.subject,
        attachments: pdfAttachments,
        html: customerMail.html,
      });
      if (customerRes.error) {
        console.error("WeVino customer confirmation email rejected:", customerRes.error);
        await logEmailToDb(
          email,
          customerMail.subject,
          "order-confirmation",
          "failed",
          customerRes.error.message || "Resend error",
          { orderRef, paymentMethod }
        );
      } else {
        await Promise.allSettled([
          supabaseAdmin
            .from("orders")
            .update({ email_sent_at: new Date().toISOString() })
            .eq("payment_intent_id", orderRef),
          logEmailToDb(email, customerMail.subject, "order-confirmation", "sent", null, {
            orderRef,
            paymentMethod,
          }),
        ]);
      }
    } catch (customerMailErr) {
      console.error("WeVino customer confirmation email error:", customerMailErr);
    }

    // Mark any abandoned checkout session for this customer as completed
    const restoredSessionId =
      typeof body.restoredSessionId === "string" ? body.restoredSessionId : null;
    await completeCheckoutSession(null, email, restoredSessionId).catch(() => {});

    if (paymentMethod === "sepa" && sepaConfigured && sepaQrDataUrl) {
      return NextResponse.json({
        ok: true,
        orderRef,
        sepaQrDataUrl,
        sepaIban: wevinoIban,
        sepaBic: wevinoBic || null,
        sepaBeneficiary: wevinoBeneficiary,
        pdfBase64,
        authTotals: {
          subtotalInclEur: authTotals.subtotalInclEur,
          subtotalExclEur: authTotals.subtotalExclEur,
          discountInclEur: authTotals.discountInclEur,
          discountExclEur: authTotals.discountExclEur,
          shippingInclEur: authTotals.shippingInclEur,
          shippingExclEur: authTotals.shippingExclEur,
          totalExclEur: authTotals.totalExclEur,
          vatAmountEur: authTotals.vatAmountEur,
          totalInclEur: authTotals.totalInclEur,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      orderRef,
      sepaQrDataUrl: null,
      pdfBase64,
      authTotals: {
        subtotalInclEur: authTotals.subtotalInclEur,
        subtotalExclEur: authTotals.subtotalExclEur,
        discountInclEur: authTotals.discountInclEur,
        discountExclEur: authTotals.discountExclEur,
        shippingInclEur: authTotals.shippingInclEur,
        shippingExclEur: authTotals.shippingExclEur,
        totalExclEur: authTotals.totalExclEur,
        vatAmountEur: authTotals.vatAmountEur,
        totalInclEur: authTotals.totalInclEur,
      },
    });
  } catch (err) {
    console.error("WeVino order error:", err);
    return NextResponse.json({ error: VALIDATION_ERRORS.fr.serverError }, { status: 500 });
  }
}
