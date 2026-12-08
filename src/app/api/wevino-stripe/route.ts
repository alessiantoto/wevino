import { NextResponse } from "next/server";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { calculateAuthoritativeOrderTotals } from "@/lib/wevino-pricing-server";
import {
  backupWeVinoSessionForPI,
  getStripeClient,
  isStripeConfigured,
} from "@/lib/wevino-stripe";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      available: isStripeConfigured(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}

export async function POST(req: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe online payments are not configured yet." },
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
        { error: "Too many checkout requests. Please wait a minute.", retryAfter },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const action: "init" | "prepare" = body.action === "prepare" ? "prepare" : "init";
    const lang: "fr" | "nl" | "en" | "de" =
      body.lang === "nl" || body.lang === "en" || body.lang === "de" ? body.lang : "fr";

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
    const receiveMethod: "delivery" | "pickup" =
      body.receiveMethod === "pickup" ? "pickup" : "delivery";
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
    const vatMode: "TVAC" | "HTVA" = body.vatMode === "excl" ? "HTVA" : "TVAC";
    const rawCouponCode = String(body.couponCode || "").trim().toUpperCase().slice(0, 64);
    const restoredSessionId =
      typeof body.restoredSessionId === "string" ? body.restoredSessionId : null;
    const items = Array.isArray(body.items) ? body.items.slice(0, 100) : [];

    if (items.length === 0) {
      return NextResponse.json({ error: "Votre panier est vide." }, { status: 400 });
    }

    if (action === "prepare") {
      if (body.acceptedTerms !== true) {
        return NextResponse.json(
          { error: "Confirmation +18 ans et acceptation des conditions requises." },
          { status: 400 }
        );
      }
      if (!rawFirstName || !rawLastName || !email || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
        return NextResponse.json({ error: "Coordonnées invalides." }, { status: 400 });
      }
      if (receiveMethod === "delivery" && (!rawStreet || !rawPostalCode || !rawCity)) {
        return NextResponse.json({ error: "Adresse de livraison incomplète." }, { status: 400 });
      }
    }

    // Authoritative server-side pricing & live stock verification
    let authTotals;
    try {
      authTotals = await calculateAuthoritativeOrderTotals({
        rawItems: items,
        receiveMethod,
        country: rawCountry,
        vatMode,
        couponCode: rawCouponCode || null,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur de calcul ou stock insuffisant.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const amountCents = Math.round(authTotals.totalInclEur * 100);
    if (!Number.isFinite(amountCents) || amountCents < 50) {
      return NextResponse.json({ error: "Montant minimum Stripe (€0,50) non atteint." }, { status: 400 });
    }

    const itemsCompact = authTotals.items
      .map((it) => `${it.id}:${it.quantity}`)
      .join(",")
      .slice(0, 490);

    const metadata: Record<string, string> = {
      locale: lang,
      email: email.slice(0, 200),
      fullName: `${rawFirstName} ${rawLastName}`.trim().slice(0, 200),
      phone: rawPhone.slice(0, 60),
      receiveMethod,
      country: rawCountry,
      street: rawStreet.slice(0, 200),
      postalCode: rawPostalCode.slice(0, 30),
      city: rawCity.slice(0, 100),
      companyName: rawCompanyName.slice(0, 150),
      vatNumber: rawVatNumber.slice(0, 50),
      vatMode,
      isGift: isGift ? "yes" : "no",
      requestOwc: requestOwc ? "yes" : "no",
      giftMessage: rawGiftMessage.slice(0, 200),
      notes: rawNotes.slice(0, 200),
      couponId: authTotals.couponId || "",
      couponCode: authTotals.couponCode || "",
      items_compact: itemsCompact,
    };

    const stripe = getStripeClient();
    const existingPiId =
      typeof body.paymentIntentId === "string" && body.paymentIntentId.startsWith("pi_")
        ? body.paymentIntentId.trim()
        : null;

    const rawSubMethod = typeof body.stripeSubMethod === "string" ? body.stripeSubMethod.trim() : "";
    const stripeSubMethod: "bancontact" | "card" | "revolut_pay" | "ideal" | null =
      rawSubMethod === "bancontact" ||
      rawSubMethod === "card" ||
      rawSubMethod === "revolut_pay" ||
      rawSubMethod === "ideal"
        ? rawSubMethod
        : null;

    const createFreshPI = () =>
      stripe.paymentIntents.create({
        amount: amountCents,
        currency: "eur",
        ...(stripeSubMethod
          ? { payment_method_types: [stripeSubMethod] }
          : { automatic_payment_methods: { enabled: true } }),
        ...(email ? { receipt_email: email } : {}),
        description: `Commande WeVino — ${rawFirstName} ${rawLastName}`.trim(),
        metadata,
      });

    let pi: Awaited<ReturnType<typeof stripe.paymentIntents.create>>;

    if (existingPiId) {
      try {
        const current = await stripe.paymentIntents.retrieve(existingPiId);
        const matchesSubMethod = stripeSubMethod
          ? !current.automatic_payment_methods?.enabled &&
            Array.isArray(current.payment_method_types) &&
            current.payment_method_types.length === 1 &&
            current.payment_method_types[0] === stripeSubMethod
          : Boolean(current?.automatic_payment_methods?.enabled);

        if (
          current &&
          current.status !== "succeeded" &&
          current.status !== "canceled" &&
          matchesSubMethod
        ) {
          pi = await stripe.paymentIntents.update(existingPiId, {
            amount: amountCents,
            currency: "eur",
            ...(email ? { receipt_email: email } : {}),
            metadata,
          });
        } else {
          pi = await createFreshPI();
        }
      } catch {
        pi = await createFreshPI();
      }
    } else {
      pi = await createFreshPI();
    }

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

    await backupWeVinoSessionForPI({
      paymentIntentId: pi.id,
      email,
      firstName: rawFirstName,
      lastName: rawLastName,
      phone: rawPhone,
      companyName: rawCompanyName,
      vatNumber: rawVatNumber,
      street: rawStreet,
      postalCode: rawPostalCode,
      city: rawCity,
      country: rawCountry,
      receiveMethod,
      vatMode,
      isGift,
      giftMessage: rawGiftMessage,
      requestOwc,
      notes: rawNotes,
      locale: lang,
      parcelCount: authTotals.parcelCount,
      couponCode: authTotals.couponCode,
      restoredSessionId,
      items: authTotals.items,
      authTotals: authTotalsSnapshot,
      totalAmountEur: authTotals.totalInclEur,
    });

    return NextResponse.json({
      clientSecret: pi.client_secret,
      paymentIntentId: pi.id,
      amountEur: authTotals.totalInclEur,
      authTotals: authTotalsSnapshot,
    });
  } catch (err) {
    console.error("[WEVINO STRIPE INIT] Error:", err);
    return NextResponse.json(
      { error: "Unable to initialize Stripe checkout." },
      { status: 500 }
    );
  }
}
