import { NextResponse } from "next/server";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase-admin";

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

    const firstName = escapeHtml(String(body.firstName || "").trim()).slice(0, 80);
    const lastName = escapeHtml(String(body.lastName || "").trim()).slice(0, 80);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 150);
    const phone = escapeHtml(String(body.phone || "").trim()).slice(0, 40);
    const companyName = escapeHtml(String(body.companyName || "").trim()).slice(0, 120);
    const vatNumber = escapeHtml(String(body.vatNumber || "").trim()).slice(0, 40);
    const receiveMethod = body.receiveMethod === "pickup" ? "pickup" : "delivery";
    const country = escapeHtml(String(body.country || "BE").trim()).slice(0, 10);
    const street = escapeHtml(String(body.street || "").trim()).slice(0, 180);
    const postalCode = escapeHtml(String(body.postalCode || "").trim()).slice(0, 20);
    const city = escapeHtml(String(body.city || "").trim()).slice(0, 80);
    const parcelCount = Math.max(1, Math.min(99, Number(body.parcelCount) || 1));
    const notes = escapeHtml(String(body.notes || "").trim()).slice(0, 600);
    const isGift = Boolean(body.isGift);
    const giftMessage = isGift
      ? escapeHtml(String(body.giftMessage || "").trim()).slice(0, 200)
      : "";
    const requestOwc = Boolean(body.requestOwc);
    const vatMode = body.vatMode === "excl" ? "HTVA" : "TVAC";
    const subtotalFormatted = escapeHtml(String(body.subtotalFormatted || "")).slice(0, 40);
    const shippingFormatted = escapeHtml(String(body.shippingFormatted || "")).slice(0, 40);
    const vatFormatted = escapeHtml(String(body.vatFormatted || "")).slice(0, 40);
    const totalExclFormatted = escapeHtml(String(body.totalExclFormatted || "")).slice(0, 40);
    const totalFormatted = escapeHtml(String(body.totalFormatted || "")).slice(0, 40);
    const parsedTotalInclEur = Number(body.totalInclEur);
    const totalInclEur =
      Number.isFinite(parsedTotalInclEur) && parsedTotalInclEur > 0
        ? Number(parsedTotalInclEur.toFixed(2))
        : 0;
    const items = Array.isArray(body.items) ? body.items.slice(0, 100) : [];

    if (body.acceptedTerms !== true) {
      return NextResponse.json(
        { error: errs.termsRequired },
        { status: 400 }
      );
    }
    if (!firstName || !lastName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: errs.invalidContact }, { status: 400 });
    }
    if (receiveMethod === "delivery" && (!street || !postalCode || !city)) {
      return NextResponse.json({ error: errs.invalidAddress }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: errs.emptyCart }, { status: 400 });
    }
    if (totalInclEur <= 0) {
      return NextResponse.json({ error: errs.invalidTotal }, { status: 400 });
    }

    const orderRef = `WV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullName = `${firstName} ${lastName}`;
    const locale = resolveMollieLocale(lang, country);
    const descriptionPrefix =
      lang === "de"
        ? "Bestellung WeVino"
        : lang === "nl"
        ? "Bestelling WeVino"
        : lang === "en"
        ? "WeVino Order"
        : "Commande WeVino";
    const redirectPath =
      lang === "fr"
        ? `/checkout/success?order=${orderRef}`
        : `/${lang}/checkout/success?order=${orderRef}`;

    const mollieRes = await fetch("https://api.mollie.com/v2/payments", {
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
        redirectUrl: `https://www.wevino.be${redirectPath}`,
        webhookUrl: `https://www.wevino.be/api/wevino-mollie/webhook`,
        metadata: {
          orderRef,
          email,
          fullName,
          lang,
          isGift,
          requestOwc,
          ...(giftMessage ? { giftMessage } : {}),
        },
      }),
    });

    const data = await mollieRes.json().catch(() => null);
    const checkoutUrl = data?._links?.checkout?.href;

    if (!mollieRes.ok || !checkoutUrl) {
      console.error("Mollie payment creation error:", mollieRes.status, data);
      return NextResponse.json(
        { error: errs.initFailed },
        { status: 502 }
      );
    }

    const receptionTextFr =
      receiveMethod === "pickup"
        ? "Retrait Liedekerke (Gratuit · Vijfhoekstraat 55, 1770 Liedekerke)"
        : `DPD ${country} (${parcelCount} colis) — ${street}, ${postalCode} ${city}`;

    const itemLines: { name: string; qty: number; lineTotal: string }[] = items.map(
      (it: { name?: unknown; quantity?: unknown; lineTotal?: unknown }) => ({
        name: escapeHtml(String(it.name || "Vin")).slice(0, 160),
        qty: Math.max(1, Math.min(999, Number(it.quantity) || 1)),
        lineTotal: escapeHtml(String(it.lineTotal || "")).slice(0, 40),
      })
    );

    try {
      await supabaseAdmin.from("contact_messages").insert([
        {
          name: companyName ? `${fullName} (${companyName})` : fullName,
          email,
          message: [
            `[Commande WeVino ${orderRef} — Paiement en ligne Mollie EN ATTENTE]`,
            `Mollie ID: ${data.id || "-"}`,
            `Langue: ${lang.toUpperCase()}`,
            companyName ? `Société: ${companyName}` : "",
            vatNumber ? `N° TVA: ${vatNumber}` : "",
            `Téléphone: ${phone || "-"}`,
            `Réception: ${receptionTextFr}`,
            `Paiement: Paiement en ligne Mollie (${totalInclEur.toFixed(2)} EUR)`,
            isGift ? "Option Cadeau: OUI (ne pas joindre les prix dans le colis)" : "",
            giftMessage ? `Mot cadeau: ${giftMessage}` : "",
            requestOwc ? "Option OWC: OUI (caisse bois d'origine si dispo 6/12 fl.)" : "",
            subtotalFormatted ? `Sous-total (${vatMode}): ${subtotalFormatted}` : "",
            `Livraison: ${shippingFormatted || "-"}`,
            vatFormatted ? `TVA (21%): ${vatFormatted}` : "",
            totalExclFormatted ? `Total HTVA: ${totalExclFormatted}` : "",
            `Total (${vatMode}): ${totalFormatted || `${totalInclEur.toFixed(2)} EUR`}`,
            notes ? `Remarque: ${notes}` : "",
            "",
            ...itemLines.map((l) => `- ${l.qty}x ${l.name} (${l.lineTotal})`),
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ]);
    } catch (dbErr) {
      console.error("WeVino Mollie pending order DB log error:", dbErr);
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
