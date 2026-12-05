import { NextResponse } from "next/server";
import { resend } from "@/lib/resend-service";
import { rateLimiters, getClientIp, checkRateLimit } from "@/lib/ratelimit";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { generateEpcSepaQrDataUrl } from "@/lib/epc-qr";
import { generateOrderInvoicePdf, toBase64 } from "@/lib/invoice-pdf";

type OrderLang = "fr" | "nl" | "en" | "de";

function escapeHtml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const VALIDATION_ERRORS: Record<
  OrderLang,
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

const COUNTRY_NAMES: Record<string, Record<OrderLang, string>> = {
  BE: { fr: "Belgique", nl: "België", en: "Belgium", de: "Belgien" },
  NL: { fr: "Pays-Bas", nl: "Nederland", en: "Netherlands", de: "Niederlande" },
  LU: { fr: "Luxembourg", nl: "Luxemburg", en: "Luxembourg", de: "Luxemburg" },
  DE: { fr: "Allemagne", nl: "Duitsland", en: "Germany", de: "Deutschland" },
  FR: { fr: "France", nl: "Frankrijk", en: "France", de: "Frankreich" },
};

const CUSTOMER_EMAIL_COPY: Record<
  OrderLang,
  {
    subjectPrefix: string;
    heading: string;
    greeting: (name: string) => string;
    intro: string;
    refLabel: string;
    nextStepTitle: string;
    nextStepSepa: string;
    nextStepPickupPay: string;
    customerTitle: string;
    companyLabel: string;
    vatLabel: string;
    receptionLabel: string;
    pickupText: string;
    deliveryPrefix: string;
    parcelSingular: string;
    parcelPlural: string;
    paymentLabel: string;
    sepaLabel: string;
    pickupPayLabel: string;
    giftOptionText: string;
    giftMessageLabel: string;
    owcOptionText: string;
    notesLabel: string;
    itemsTitle: string;
    qtyCol: string;
    wineCol: string;
    amountCol: string;
    subtotalLabel: string;
    shippingLabel: string;
    vatRowLabel: string;
    totalExclLabel: string;
    totalLabel: string;
    sepaTransferTitle: string;
    sepaBeneficiaryLabel: string;
    sepaIbanLabel: string;
    sepaBicLabel: string;
    sepaAmountLabel: string;
    sepaReferenceLabel: string;
    sepaTransferHint: string;
    footerLine: string;
  }
> = {
  fr: {
    subjectPrefix: "Confirmation de votre commande WeVino",
    heading: "Merci pour votre commande",
    greeting: (name) => `Bonjour ${name},`,
    intro:
      "Votre demande de commande chez WeVino a bien été enregistrée. Vous trouverez votre récapitulatif complet ci-dessous ainsi que votre facture proforma en pièce jointe PDF.",
    refLabel: "Référence",
    nextStepTitle: "Prochaine étape",
    nextStepSepa:
      "Jurgen De Weghe vérifie la disponibilité immédiate de vos bouteilles en cave et vous transmettra par e-mail la confirmation ainsi que les coordonnées pour le virement bancaire SEPA anticipé (en mentionnant votre référence).",
    nextStepPickupPay:
      "Jurgen De Weghe vérifie la disponibilité de vos bouteilles en cave et vous contactera par e-mail ou téléphone pour convenir d'un rendez-vous de retrait au Vijfhoekstraat 55, 1770 Liedekerke. Le règlement s'effectuera sur place (Bancontact / Payconiq / Espèces).",
    customerTitle: "Coordonnées",
    companyLabel: "Société",
    vatLabel: "N° TVA",
    receptionLabel: "Mode de réception",
    pickupText: "Retrait gratuit au chai — Vijfhoekstraat 55, 1770 Liedekerke (sur rendez-vous)",
    deliveryPrefix: "Livraison DPD",
    parcelSingular: "colis",
    parcelPlural: "colis",
    paymentLabel: "Paiement choisi",
    sepaLabel: "Virement bancaire SEPA anticipé",
    pickupPayLabel: "Paiement sur place au retrait à Liedekerke (Bancontact / Payconiq / Espèces)",
    giftOptionText: "Commande cadeau (prix masqués dans le colis)",
    giftMessageLabel: "Mot cadeau",
    owcOptionText: "Emballage en caisse bois d'origine (OWC) demandé si disponible pour 6/12 fl.",
    notesLabel: "Remarque / créneau",
    itemsTitle: "Bouteilles sélectionnées",
    qtyCol: "Qté",
    wineCol: "Cuvée",
    amountCol: "Montant",
    subtotalLabel: "Sous-total",
    shippingLabel: "Livraison",
    vatRowLabel: "TVA (21%)",
    totalExclLabel: "Total HTVA",
    totalLabel: "Total TVAC",
    sepaTransferTitle: "Coordonnées pour le virement SEPA",
    sepaBeneficiaryLabel: "Bénéficiaire",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Montant",
    sepaReferenceLabel: "Communication",
    sepaTransferHint:
      "Veuillez mentionner la communication ci-dessus afin d'accélérer le traitement de votre commande (un QR code EPC SEPA est également disponible sur votre reçu de commande).",
    footerLine:
      "WeVino · Jurgen De Weghe · Vijfhoekstraat 55, 1770 Liedekerke · jdeweghe@wevino.be · +32 475 39 87 55",
  },
  nl: {
    subjectPrefix: "Bevestiging van uw WeVino-bestelling",
    heading: "Bedankt voor uw bestelling",
    greeting: (name) => `Beste ${name},`,
    intro:
      "Uw bestelaanvraag bij WeVino is goed geregistreerd. Hieronder vindt u het volledige overzicht en in bijlage uw proforma-factuur als PDF.",
    refLabel: "Referentie",
    nextStepTitle: "Volgende stap",
    nextStepSepa:
      "Jurgen De Weghe controleert de voorraad in onze kelder en bezorgt u per e-mail de bevestiging samen met de gegevens voor de voorafgaande SEPA-overschrijving (met vermelding van uw referentie).",
    nextStepPickupPay:
      "Jurgen De Weghe controleert de voorraad in onze kelder en neemt contact met u op om een afhaalmoment af te spreken in de Vijfhoekstraat 55, 1770 Liedekerke. Betaling gebeurt ter plaatse (Bancontact / Payconiq / Contant).",
    customerTitle: "Gegevens",
    companyLabel: "Bedrijf",
    vatLabel: "Btw-nummer",
    receptionLabel: "Levering / Afhaling",
    pickupText: "Gratis afhaling in Liedekerke — Vijfhoekstraat 55, 1770 Liedekerke (op afspraak)",
    deliveryPrefix: "DPD-levering",
    parcelSingular: "pakket",
    parcelPlural: "pakketten",
    paymentLabel: "Gekozen betaalmethode",
    sepaLabel: "Voorafgaande SEPA-overschrijving",
    pickupPayLabel: "Betaling ter plaatse bij afhaling in Liedekerke (Bancontact / Payconiq / Contant)",
    giftOptionText: "Cadeaubestelling (geen prijzen in het pakket)",
    giftMessageLabel: "Cadeauboodschap",
    owcOptionText: "Verpakking in originele houten kist (OWC) gevraagd indien beschikbaar voor 6/12 fl.",
    notesLabel: "Opmerking / afhaalmoment",
    itemsTitle: "Geselecteerde wijnen",
    qtyCol: "Aantal",
    wineCol: "Wijn",
    amountCol: "Bedrag",
    subtotalLabel: "Subtotaal",
    shippingLabel: "Verzending",
    vatRowLabel: "Btw (21%)",
    totalExclLabel: "Totaal excl. btw",
    totalLabel: "Totaal incl. btw",
    sepaTransferTitle: "Gegevens voor SEPA-overschrijving",
    sepaBeneficiaryLabel: "Begunstigde",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Bedrag",
    sepaReferenceLabel: "Mededeling",
    sepaTransferHint:
      "Gelieve bovenstaande mededeling te vermelden voor een vlotte verwerking (op uw bestelbon staat ook een scanbare EPC SEPA QR-code).",
    footerLine:
      "WeVino · Jurgen De Weghe · Vijfhoekstraat 55, 1770 Liedekerke · jdeweghe@wevino.be · +32 475 39 87 55",
  },
  en: {
    subjectPrefix: "Confirmation of your WeVino order",
    heading: "Thank you for your order",
    greeting: (name) => `Hello ${name},`,
    intro:
      "Your order request with WeVino has been recorded. Below is your complete order summary, and your proforma PDF invoice is attached.",
    refLabel: "Reference",
    nextStepTitle: "Next step",
    nextStepSepa:
      "Jurgen De Weghe will verify bottle availability in the cellar and send you an email confirmation along with the advance SEPA bank transfer details (referencing your order code).",
    nextStepPickupPay:
      "Jurgen De Weghe will verify bottle availability in the cellar and contact you by email or phone to arrange a pickup appointment at Vijfhoekstraat 55, 1770 Liedekerke. Payment is made on-site upon pickup (Bancontact / Payconiq / Cash).",
    customerTitle: "Contact details",
    companyLabel: "Company",
    vatLabel: "VAT number",
    receptionLabel: "Delivery / Pickup",
    pickupText: "Free cellar pickup — Vijfhoekstraat 55, 1770 Liedekerke (by appointment)",
    deliveryPrefix: "DPD delivery",
    parcelSingular: "parcel",
    parcelPlural: "parcels",
    paymentLabel: "Payment method",
    sepaLabel: "Advance SEPA bank transfer",
    pickupPayLabel: "On-site payment on pickup in Liedekerke (Bancontact / Payconiq / Cash)",
    giftOptionText: "Gift order (prices omitted from parcel)",
    giftMessageLabel: "Gift message",
    owcOptionText: "Original wooden case (OWC) packaging requested if available for 6/12 btl.",
    notesLabel: "Notes / pickup slot",
    itemsTitle: "Selected wines",
    qtyCol: "Qty",
    wineCol: "Wine",
    amountCol: "Amount",
    subtotalLabel: "Subtotal",
    shippingLabel: "Shipping",
    vatRowLabel: "VAT (21%)",
    totalExclLabel: "Total excl. VAT",
    totalLabel: "Total incl. VAT",
    sepaTransferTitle: "SEPA bank transfer details",
    sepaBeneficiaryLabel: "Beneficiary",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Amount",
    sepaReferenceLabel: "Reference",
    sepaTransferHint:
      "Please include the reference above so we can process your order promptly (an EPC SEPA QR code is also available on your order receipt).",
    footerLine:
      "WeVino · Jurgen De Weghe · Vijfhoekstraat 55, 1770 Liedekerke · jdeweghe@wevino.be · +32 475 39 87 55",
  },
  de: {
    subjectPrefix: "Bestätigung Ihrer WeVino-Bestellung",
    heading: "Vielen Dank für Ihre Bestellung",
    greeting: (name) => `Guten Tag ${name},`,
    intro:
      "Ihre Bestellanfrage bei WeVino wurde erfasst. Nachfolgend finden Sie Ihre vollständige Übersicht sowie Ihre Proforma-Rechnung im PDF-Anhang.",
    refLabel: "Referenz",
    nextStepTitle: "Nächster Schritt",
    nextStepSepa:
      "Jurgen De Weghe prüft die sofortige Verfügbarkeit Ihrer Flaschen im Weinkeller und sendet Ihnen per E-Mail die Bestätigung sowie die Bankdaten für die SEPA-Vorabüberweisung (unter Angabe Ihrer Referenz).",
    nextStepPickupPay:
      "Jurgen De Weghe prüft die Verfügbarkeit Ihrer Flaschen im Weinkeller und kontaktiert Sie per E-Mail oder Telefon, um einen Abholtermin in der Vijfhoekstraat 55, 1770 Liedekerke zu vereinbaren. Die Zahlung erfolgt vor Ort (Bancontact / Payconiq / Bar).",
    customerTitle: "Kontaktdaten",
    companyLabel: "Firma",
    vatLabel: "USt-IdNr.",
    receptionLabel: "Lieferung / Abholung",
    pickupText: "Kostenlose Abholung im Weinkeller — Vijfhoekstraat 55, 1770 Liedekerke (nach Termin)",
    deliveryPrefix: "DPD-Lieferung",
    parcelSingular: "Paket",
    parcelPlural: "Pakete",
    paymentLabel: "Gewählte Zahlungsart",
    sepaLabel: "SEPA-Vorabüberweisung",
    pickupPayLabel: "Zahlung vor Ort bei Abholung in Liedekerke (Bancontact / Payconiq / Bar)",
    giftOptionText: "Geschenkbestellung (ohne Preisangabe im Paket)",
    giftMessageLabel: "Geschenknachricht",
    owcOptionText: "Original-Holzkiste (OWC) angefragt, falls für 6/12 Fl. verfügbar",
    notesLabel: "Hinweis / Abholtermin",
    itemsTitle: "Ausgewählte Weine",
    qtyCol: "Menge",
    wineCol: "Wein",
    amountCol: "Betrag",
    subtotalLabel: "Zwischensumme",
    shippingLabel: "Versand",
    vatRowLabel: "MwSt. (21%)",
    totalExclLabel: "Gesamt exkl. MwSt.",
    totalLabel: "Gesamt inkl. MwSt.",
    sepaTransferTitle: "Bankdaten für die SEPA-Überweisung",
    sepaBeneficiaryLabel: "Begünstigter",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Betrag",
    sepaReferenceLabel: "Verwendungszweck",
    sepaTransferHint:
      "Bitte geben Sie den oben genannten Verwendungszweck an, um die Bearbeitung Ihrer Bestellung zu beschleunigen (ein EPC-SEPA-QR-Code befindet sich auch auf Ihrer Bestellbestätigung).",
    footerLine:
      "WeVino · Jurgen De Weghe · Vijfhoekstraat 55, 1770 Liedekerke · jdeweghe@wevino.be · +32 475 39 87 55",
  },
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const lang: OrderLang =
      body.lang === "nl" || body.lang === "en" || body.lang === "de" ? body.lang : "fr";
    const errs = VALIDATION_ERRORS[lang];

    const ip = getClientIp(req);
    const { allowed, retryAfter } = await checkRateLimit(
      rateLimiters.contact,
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
    const rawVatNumber = String(body.vatNumber || "").trim().slice(0, 40);
    const receiveMethod = body.receiveMethod === "pickup" ? "pickup" : "delivery";
    const rawCountry = String(body.country || "BE").trim().slice(0, 10);
    const rawStreet = String(body.street || "").trim().slice(0, 180);
    const rawPostalCode = String(body.postalCode || "").trim().slice(0, 20);
    const rawCity = String(body.city || "").trim().slice(0, 80);
    const parcelCount = Math.max(1, Math.min(99, Number(body.parcelCount) || 1));
    const paymentMethod =
      receiveMethod === "pickup" && body.paymentMethod === "pickup_pay"
        ? "pickup_pay"
        : "sepa";
    const rawNotes = String(body.notes || "").trim().slice(0, 600);
    const isGift = Boolean(body.isGift);
    const rawGiftMessage = isGift ? String(body.giftMessage || "").trim().slice(0, 400) : "";
    const requestOwc = Boolean(body.requestOwc);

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

    const vatMode = body.vatMode === "excl" ? "HTVA" : "TVAC";
    const rawSubtotalFormatted = String(body.subtotalFormatted || "").slice(0, 40);
    const rawShippingFormatted = String(body.shippingFormatted || "").slice(0, 40);
    const rawVatFormatted = String(body.vatFormatted || "").slice(0, 40);
    const rawTotalExclFormatted = String(body.totalExclFormatted || "").slice(0, 40);
    const rawTotalFormatted = String(body.totalFormatted || "").slice(0, 40);

    const subtotalFormatted = escapeHtml(rawSubtotalFormatted);
    const shippingFormatted = escapeHtml(rawShippingFormatted);
    const vatFormatted = escapeHtml(rawVatFormatted);
    const totalExclFormatted = escapeHtml(rawTotalExclFormatted);
    const totalFormatted = escapeHtml(rawTotalFormatted);

    const parsedTotalInclEur = Number(body.totalInclEur);
    const totalInclEur =
      Number.isFinite(parsedTotalInclEur) && parsedTotalInclEur > 0
        ? Number(parsedTotalInclEur.toFixed(2))
        : 0;
    const items = Array.isArray(body.items) ? body.items.slice(0, 100) : [];

    if (body.acceptedTerms !== true) {
      return NextResponse.json({ error: errs.termsRequired }, { status: 400 });
    }
    if (!rawFirstName || !rawLastName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: errs.invalidContact }, { status: 400 });
    }
    if (receiveMethod === "delivery" && (!rawStreet || !rawPostalCode || !rawCity)) {
      return NextResponse.json({ error: errs.invalidAddress }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: errs.emptyCart }, { status: 400 });
    }

    const orderRef = `WV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullName = `${firstName} ${lastName}`;

    const wevinoIban = (process.env.WEVINO_IBAN || "")
      .trim()
      .replace(/\s+/g, "")
      .toUpperCase();
    const wevinoBic = (process.env.WEVINO_BIC || "").trim().toUpperCase();
    const wevinoBeneficiary = (process.env.WEVINO_BENEFICIARY || "").trim();
    const sepaConfigured = Boolean(wevinoIban && wevinoBeneficiary);

    let sepaQrDataUrl: string | null = null;
    if (paymentMethod === "sepa" && sepaConfigured && totalInclEur > 0) {
      sepaQrDataUrl = await generateEpcSepaQrDataUrl({
        iban: wevinoIban,
        bic: wevinoBic,
        beneficiary: wevinoBeneficiary,
        amountEur: totalInclEur,
        reference: orderRef,
        remittanceText: `WeVino ${orderRef}`,
      });
    }
    const receptionTextFr =
      receiveMethod === "pickup"
        ? "Retrait Liedekerke (Gratuit · Vijfhoekstraat 55, 1770 Liedekerke)"
        : `DPD ${country} (${parcelCount} colis) — ${street}, ${postalCode} ${city}`;
    const paymentTextFr =
      paymentMethod === "pickup_pay"
        ? "Paiement sur place lors du retrait à Liedekerke (Bancontact / Payconiq / Espèces)"
        : "Virement bancaire SEPA anticipé (à réception de la confirmation de stock)";

    const rawItemLines: { name: string; qty: number; lineTotal: string }[] = items.map(
      (it: { name?: unknown; quantity?: unknown; lineTotal?: unknown }) => {
        const name = String(it.name || "Vin").trim().slice(0, 160);
        const qty = Math.max(1, Math.min(999, Number(it.quantity) || 1));
        const lineTotal = String(it.lineTotal || "").trim().slice(0, 40);
        return { name, qty, lineTotal };
      }
    );

    const itemLines: { name: string; qty: number; lineTotal: string }[] = rawItemLines.map((it) => ({
      name: escapeHtml(it.name),
      qty: it.qty,
      lineTotal: escapeHtml(it.lineTotal),
    }));

    // Generate Proforma / Order Confirmation PDF (non-blocking if PDF generation fails)
    let pdfBytes: Uint8Array | null = null;
    try {
      pdfBytes = await generateOrderInvoicePdf({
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
        vatMode,
        subtotalFormatted: rawSubtotalFormatted,
        shippingFormatted: rawShippingFormatted,
        totalExclFormatted: rawTotalExclFormatted,
        vatFormatted: rawVatFormatted,
        totalFormatted: rawTotalFormatted,
        totalInclEur,
        isGift,
        giftMessage: rawGiftMessage,
        requestOwc,
        notes: rawNotes,
        items: rawItemLines.map((l) => ({
          name: l.name,
          quantity: l.qty,
          lineTotal: l.lineTotal,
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

    try {
      await supabaseAdmin.from("contact_messages").insert([
        {
          name: rawCompanyName ? `${rawFirstName} ${rawLastName} (${rawCompanyName})` : `${rawFirstName} ${rawLastName}`,
          email,
          message: [
            `[Commande WeVino ${orderRef}]`,
            `Langue: ${lang.toUpperCase()}`,
            rawCompanyName ? `Société: ${rawCompanyName}` : "",
            rawVatNumber ? `N° TVA: ${rawVatNumber}` : "",
            `Téléphone: ${rawPhone || "-"}`,
            `Réception: ${receiveMethod === "pickup" ? "Retrait Liedekerke" : `DPD ${rawCountry} (${parcelCount} colis) - ${rawStreet}, ${rawPostalCode} ${rawCity}`}`,
            `Paiement: ${paymentMethod}`,
            isGift ? "Option Cadeau: OUI (ne pas joindre les prix dans le colis)" : "",
            rawGiftMessage ? `Mot cadeau: ${rawGiftMessage}` : "",
            requestOwc ? "Option OWC: OUI (caisse bois d'origine si dispo 6/12 fl.)" : "",
            rawSubtotalFormatted ? `Sous-total (${vatMode}): ${rawSubtotalFormatted}` : "",
            `Livraison: ${rawShippingFormatted || "-"}`,
            rawVatFormatted ? `TVA (21%): ${rawVatFormatted}` : "",
            rawTotalExclFormatted ? `Total HTVA: ${rawTotalExclFormatted}` : "",
            `Total (${vatMode}): ${rawTotalFormatted}`,
            rawNotes ? `Remarque: ${rawNotes}` : "",
            "",
            ...rawItemLines.map((l) => `- ${l.qty}x ${l.name} (${l.lineTotal})`),
          ]
            .filter(Boolean)
            .join("\n"),
        },
      ]);
    } catch (dbErr) {
      console.error("WeVino order DB log error:", dbErr);
    }

    const rowsHtml = itemLines
      .map(
        (l) => `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #eee;width:54px;"><strong>${l.qty}x</strong></td>
          <td style="padding:10px;border-bottom:1px solid #eee;"><strong>${l.name}</strong></td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;">${l.lineTotal}</td>
        </tr>`
      )
      .join("");

    // 1. Merchant notification email to Jurgen De Weghe
    try {
      await resend.emails.send({
        from: "WeVino Commandes <noreply@wevino.be>",
        to: ["jdeweghe@wevino.be"],
        reply_to: email,
        subject: `Nouvelle commande ${orderRef} — ${companyName ? `${companyName} (${fullName})` : fullName}`,
        attachments: pdfAttachments,
        html: `
          <div style="font-family:sans-serif;max-width:620px;margin:0 auto;color:#190D10;line-height:1.6;background:#FFFFFF;border:1px solid #E6DDD0;border-radius:16px;padding:24px;">
            <h2 style="color:#5E1724;margin-top:0;">Nouvelle commande ${orderRef}</h2>
            <p style="margin:0 0 12px;">
              <strong>Client :</strong> ${fullName} (${lang.toUpperCase()})<br/>
              ${companyName ? `<strong>Société :</strong> ${companyName}<br/>` : ""}
              ${vatNumber ? `<strong>N° TVA / BTW :</strong> ${vatNumber}<br/>` : ""}
              <strong>E-mail :</strong> ${email}<br/>
              <strong>Téléphone :</strong> ${phone || "-"}<br/>
              <strong>Réception :</strong> ${receptionTextFr}<br/>
              <strong>Paiement choisi :</strong> ${paymentTextFr}
            </p>
            ${
              isGift || requestOwc
                ? `<div style="background:#FDF6EC;border:1px solid #C8A253;padding:12px 14px;margin:12px 0;border-radius:8px;font-size:14px;">
                    ${isGift ? `<div><strong>🎁 Commande cadeau :</strong> Ne pas joindre les prix dans le colis</div>` : ""}
                    ${giftMessage ? `<div style="margin-top:4px;"><strong>Mot cadeau :</strong> ${giftMessage.replace(/\n/g, "<br/>")}</div>` : ""}
                    ${requestOwc ? `<div style="margin-top:4px;"><strong>🪵 Option OWC :</strong> Emballage en caisse bois d'origine demandé si disponible (6/12 fl.)</div>` : ""}
                  </div>`
                : ""
            }
            ${
              notes
                ? `<div style="background:#FAF6F0;border-left:3px solid #C8A253;padding:10px 14px;margin:12px 0;border-radius:6px;">
                    <strong>Remarque client :</strong><br/>${notes.replace(/\n/g, "<br/>")}
                  </div>`
                : ""
            }
            <table style="width:100%;border-collapse:collapse;margin:16px 0;">
              <tbody>${rowsHtml}</tbody>
            </table>
            <div style="background:#FAF6F0;padding:14px 16px;border-radius:10px;font-size:14px;">
              ${subtotalFormatted ? `<div><strong>Sous-total (${vatMode}) :</strong> ${subtotalFormatted}</div>` : ""}
              <div><strong>Livraison (${vatMode}) :</strong> ${shippingFormatted || "-"}</div>
              ${totalExclFormatted ? `<div><strong>Total HTVA :</strong> ${totalExclFormatted}</div>` : ""}
              ${vatFormatted ? `<div><strong>TVA (21%) :</strong> ${vatFormatted}</div>` : ""}
              <div style="margin-top:6px;font-size:16px;color:#5E1724;"><strong>Total TVAC :</strong> ${totalFormatted}</div>
            </div>
          </div>
        `,
      });
    } catch (mailErr) {
      console.error("WeVino merchant order email error:", mailErr);
    }

    // 2. Customer confirmation email (localized FR / NL / EN / DE)
    try {
      const c = CUSTOMER_EMAIL_COPY[lang];
      const localizedCountry = COUNTRY_NAMES[country]?.[lang] || country;
      const parcelWord = parcelCount > 1 ? c.parcelPlural : c.parcelSingular;
      const customerReception =
        receiveMethod === "pickup"
          ? c.pickupText
          : `${c.deliveryPrefix} ${localizedCountry} (${parcelCount} ${parcelWord}) — ${street}, ${postalCode} ${city}`;
      const customerPayment =
        paymentMethod === "pickup_pay" ? c.pickupPayLabel : c.sepaLabel;
      const customerNextStep =
        paymentMethod === "pickup_pay" ? c.nextStepPickupPay : c.nextStepSepa;
      const sepaDetailsHtml =
        paymentMethod === "sepa" && sepaConfigured
          ? `<div style="background:#FFFFFF;border:1px solid #C8A253;border-radius:12px;padding:14px 16px;margin:16px 0;font-size:14px;">
              <div style="font-weight:700;color:#5E1724;margin-bottom:8px;">${c.sepaTransferTitle}</div>
              <div><strong>${c.sepaBeneficiaryLabel}:</strong> ${escapeHtml(wevinoBeneficiary)}</div>
              <div><strong>${c.sepaIbanLabel}:</strong> <span style="font-family:monospace;">${escapeHtml(wevinoIban)}</span></div>
              ${wevinoBic ? `<div><strong>${c.sepaBicLabel}:</strong> <span style="font-family:monospace;">${escapeHtml(wevinoBic)}</span></div>` : ""}
              ${totalFormatted ? `<div><strong>${c.sepaAmountLabel}:</strong> ${totalFormatted}</div>` : ""}
              <div><strong>${c.sepaReferenceLabel}:</strong> <span style="font-family:monospace;">${orderRef}</span></div>
              <div style="margin-top:8px;font-size:12px;color:#5B4D50;">${c.sepaTransferHint}</div>
            </div>`
          : "";

      await resend.emails.send({
        from: "WeVino <noreply@wevino.be>",
        to: [email],
        reply_to: "jdeweghe@wevino.be",
        subject: `${c.subjectPrefix} ${orderRef}`,
        attachments: pdfAttachments,
        html: `
          <div style="font-family:sans-serif;max-width:620px;margin:0 auto;color:#190D10;line-height:1.6;background:#FAF6F0;padding:24px;">
            <div style="background:#FFFFFF;border:1px solid #E6DDD0;border-radius:16px;overflow:hidden;">
              <div style="background:#5E1724;padding:22px 24px;color:#FFFFFF;">
                <div style="font-size:12px;letter-spacing:0.15em;text-transform:uppercase;color:#DFC078;font-weight:700;">WeVino · Liedekerke</div>
                <h1 style="margin:6px 0 4px;font-size:24px;line-height:1.2;">${c.heading}</h1>
                <div style="font-family:monospace;font-size:13px;color:#F2DA9C;">${c.refLabel}: ${orderRef}</div>
              </div>

              <div style="padding:24px;">
                <p style="margin-top:0;">${c.greeting(firstName)}</p>
                <p>${c.intro}</p>

                <div style="background:#FAF6F0;border:1px solid #C8A253;border-radius:12px;padding:14px 16px;margin:16px 0;">
                  <div style="font-weight:700;color:#5E1724;margin-bottom:4px;">${c.nextStepTitle}</div>
                  <div style="font-size:14px;color:#2D2225;">${customerNextStep}</div>
                </div>

                ${sepaDetailsHtml}

                <div style="background:#FAF6F0;border-radius:12px;padding:14px 16px;margin:16px 0;font-size:14px;">
                  <div style="font-weight:700;color:#190D10;margin-bottom:6px;">${c.customerTitle}</div>
                  <div>${fullName}</div>
                  ${companyName ? `<div><strong>${c.companyLabel}:</strong> ${companyName}</div>` : ""}
                  ${vatNumber ? `<div><strong>${c.vatLabel}:</strong> ${vatNumber}</div>` : ""}
                  <div>${email}${phone ? ` · ${phone}` : ""}</div>
                  <div style="margin-top:8px;padding-top:8px;border-top:1px solid #E6DDD0;">
                    <strong>${c.receptionLabel}:</strong><br/>${customerReception}
                  </div>
                  <div style="margin-top:8px;">
                    <strong>${c.paymentLabel}:</strong><br/>${customerPayment}
                  </div>
                  ${isGift ? `<div style="margin-top:8px;color:#5E1724;font-weight:600;">🎁 ${c.giftOptionText}</div>` : ""}
                  ${giftMessage ? `<div style="margin-top:4px;"><strong>${c.giftMessageLabel}:</strong> ${giftMessage.replace(/\n/g, "<br/>")}</div>` : ""}
                  ${requestOwc ? `<div style="margin-top:6px;color:#5E1724;font-weight:600;">🪵 ${c.owcOptionText}</div>` : ""}
                  ${
                    notes
                      ? `<div style="margin-top:8px;"><strong>${c.notesLabel}:</strong><br/>${notes.replace(/\n/g, "<br/>")}</div>`
                      : ""
                  }
                </div>

                <h3 style="color:#5E1724;margin:20px 0 8px;font-size:16px;">${c.itemsTitle}</h3>
                <table style="width:100%;border-collapse:collapse;font-size:14px;">
                  <thead>
                    <tr style="background:#FAF6F0;color:#5E1724;text-align:left;">
                      <th style="padding:8px 10px;">${c.qtyCol}</th>
                      <th style="padding:8px 10px;">${c.wineCol}</th>
                      <th style="padding:8px 10px;text-align:right;">${c.amountCol} (${vatMode})</th>
                    </tr>
                  </thead>
                  <tbody>${rowsHtml}</tbody>
                </table>

                <table style="width:100%;border-collapse:collapse;margin-top:16px;border-top:2px solid #EFE6D8;font-size:14px;">
                  <tbody>
                    ${
                      subtotalFormatted
                        ? `<tr><td style="padding:6px 0 2px;">${c.subtotalLabel} (${vatMode})</td><td style="padding:6px 0 2px;text-align:right;font-weight:700;">${subtotalFormatted}</td></tr>`
                        : ""
                    }
                    <tr><td style="padding:2px 0;">${c.shippingLabel}</td><td style="padding:2px 0;text-align:right;font-weight:700;">${shippingFormatted || "-"}</td></tr>
                    ${
                      totalExclFormatted
                        ? `<tr><td style="padding:2px 0;">${c.totalExclLabel}</td><td style="padding:2px 0;text-align:right;font-weight:700;">${totalExclFormatted}</td></tr>`
                        : ""
                    }
                    ${
                      vatFormatted
                        ? `<tr><td style="padding:2px 0;">${c.vatRowLabel}</td><td style="padding:2px 0;text-align:right;font-weight:700;">${vatFormatted}</td></tr>`
                        : ""
                    }
                    <tr>
                      <td style="padding:10px 0 0;border-top:1px solid #E6DDD0;font-size:17px;color:#5E1724;font-weight:700;">${c.totalLabel}</td>
                      <td style="padding:10px 0 0;border-top:1px solid #E6DDD0;text-align:right;font-size:17px;color:#5E1724;font-weight:700;">${totalFormatted}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style="background:#F3ECE1;padding:14px 24px;font-size:12px;color:#3D3134;text-align:center;">
                ${c.footerLine}
              </div>
            </div>
          </div>
        `,
      });
    } catch (customerMailErr) {
      console.error("WeVino customer confirmation email error:", customerMailErr);
    }

    if (paymentMethod === "sepa" && sepaConfigured && sepaQrDataUrl) {
      return NextResponse.json({
        ok: true,
        orderRef,
        sepaQrDataUrl,
        sepaIban: wevinoIban,
        sepaBic: wevinoBic || null,
        sepaBeneficiary: wevinoBeneficiary,
        pdfBase64,
      });
    }

    return NextResponse.json({ ok: true, orderRef, sepaQrDataUrl: null, pdfBase64 });
  } catch (err) {
    console.error("WeVino order error:", err);
    return NextResponse.json({ error: VALIDATION_ERRORS.fr.serverError }, { status: 500 });
  }
}
