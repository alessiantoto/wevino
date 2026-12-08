import { PDFDocument, PageSizes, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export type PdfOrderLang = "fr" | "nl" | "en" | "de";

export interface OrderInvoiceItem {
  name: string;
  quantity: number;
  lineTotal?: string;
  lineIncl?: number;
  lineExcl?: number;
}

export interface OrderInvoicePdfInput {
  orderRef: string;
  lang?: PdfOrderLang;
  dateIso?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  companyName?: string;
  vatNumber?: string;
  receiveMethod: "delivery" | "pickup";
  country?: string;
  street?: string;
  postalCode?: string;
  city?: string;
  parcelCount?: number;
  paymentMethod: "sepa" | "pickup_pay" | "online";
  vatMode?: "incl" | "excl" | "TVAC" | "HTVA";
  subtotalFormatted?: string;
  discountFormatted?: string;
  couponCode?: string;
  couponFreeShipping?: boolean;
  shippingFormatted?: string;
  totalExclFormatted?: string;
  vatFormatted?: string;
  totalFormatted?: string;
  totalInclEur?: number;
  isGift?: boolean;
  giftMessage?: string;
  requestOwc?: boolean;
  notes?: string;
  items: OrderInvoiceItem[];
  bceNumber?: string;
  iban?: string;
  bic?: string;
  beneficiary?: string;
  brandName?: string;
  founderName?: string;
  merchantCity?: string;
  merchantCountry?: string;
  contactEmail?: string;
  merchantPhone?: string;
}

const EXTRA_CHAR_MAP: Record<string, string> = {
  "€": "EUR ",
  "≤": "<=",
  "≥": ">=",
  "—": "-",
  "–": "-",
  "−": "-",
  "’": "'",
  "‘": "'",
  "“": '"',
  "”": '"',
  "„": '"',
  "…": "...",
  "×": "x",
  "·": "-",
  "•": "-",
  "œ": "oe",
  "Œ": "OE",
  "ă": "a",
  "Ă": "A",
  "ș": "s",
  "Ș": "S",
  "ş": "s",
  "Ş": "S",
  "ț": "t",
  "Ț": "T",
  "ţ": "t",
  "Ţ": "T",
  "ž": "z",
  "Ž": "Z",
  "š": "s",
  "Š": "S",
  "č": "c",
  "Č": "C",
  "ć": "c",
  "Ć": "C",
  "ł": "l",
  "Ł": "L",
  "ń": "n",
  "Ń": "N",
  "\u00A0": " ",
};

/**
 * Normalizes text to characters safely encodable by pdf-lib WinAnsi standard fonts.
 * Prevents WinAnsi encoding errors on symbols like `€`, `≤`, smart quotes, or emojis.
 */
export function sanitizeAscii(input: string): string {
  const raw = String(input ?? "");
  let mapped = "";
  for (const ch of raw) {
    if (ch in EXTRA_CHAR_MAP) {
      mapped += EXTRA_CHAR_MAP[ch];
    } else if (ch === "\r" || ch === "\n" || ch === "\t") {
      mapped += " ";
    } else {
      mapped += ch;
    }
  }
  // Keep printable ASCII + WinAnsi Latin-1 supplement (U+00A0..U+00FF)
  return mapped
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Formats an amount or pre-formatted price string cleanly for PDF output (`EUR 120.00`).
 */
export function formatPdfAmount(value: string | number | undefined): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return `EUR ${value.toFixed(2)}`;
  }
  const str = String(value ?? "").trim();
  if (!str) return "-";
  const cleaned = sanitizeAscii(str)
    .replace(/^EUR\s*/i, "")
    .trim();
  // Convert European comma decimals (e.g. "120,00") to dot decimals ("120.00") when matching numeric price
  if (/^\d[\d\s.]*,\d{2}$/.test(cleaned)) {
    const normalized = cleaned.replace(/\s+/g, "").replace(",", ".");
    return `EUR ${normalized}`;
  }
  if (/^\d[\d.,]*$/.test(cleaned)) {
    return `EUR ${cleaned}`;
  }
  return sanitizeAscii(str);
}

/**
 * Encodes a PDF Uint8Array as Base64 in both Node.js and browser environments.
 */
export function toBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

const PDF_COPY: Record<
  PdfOrderLang,
  {
    docTitle: string;
    subtitle: string;
    bceLabel: string;
    refLabel: string;
    dateLabel: string;
    buyerTitle: string;
    deliveryTitle: string;
    companyLabel: string;
    vatLabel: string;
    phoneLabel: string;
    pickupText: string;
    deliveryPrefix: string;
    parcelWord: string;
    parcelsWord: string;
    paymentLabel: string;
    sepaMethod: string;
    pickupPayMethod: string;
    onlineMethod: string;
    giftBadge: string;
    giftMsgLabel: string;
    owcBadge: string;
    notesLabel: string;
    qtyCol: string;
    wineCol: string;
    totalCol: string;
    subtotalLabel: string;
    discountLabel: string;
    freeWord: string;
    shippingLabel: string;
    totalExclLabel: string;
    vatRowLabel: string;
    totalEurLabel: string;
    paymentInstrTitle: string;
    sepaIbanLabel: string;
    sepaBicLabel: string;
    sepaBeneficiaryLabel: string;
    sepaRefLabel: string;
    pickupPayInstr: string;
    onlinePayInstr: string;
    footer: string;
  }
> = {
  fr: {
    docTitle: "PROFORMA / CONFIRMATION DE COMMANDE",
    subtitle: "Grands Crus & Vins Exclusifs",
    bceLabel: "N° BCE / KBO",
    refLabel: "Référence",
    dateLabel: "Date",
    buyerTitle: "CLIENT",
    deliveryTitle: "LIVRAISON & OPTIONS",
    companyLabel: "Société",
    vatLabel: "N° TVA",
    phoneLabel: "Tél",
    pickupText: "Retrait au chai - Liedekerke (sur rendez-vous)",
    deliveryPrefix: "Livraison DPD",
    parcelWord: "colis",
    parcelsWord: "colis",
    paymentLabel: "Paiement",
    sepaMethod: "Virement bancaire SEPA anticipé",
    pickupPayMethod: "Paiement sur place au retrait",
    onlineMethod: "Paiement en ligne (Stripe)",
    giftBadge: "CADEAU : Ne pas joindre les prix dans le colis",
    giftMsgLabel: "Message cadeau",
    owcBadge: "OWC : Emballage en caisse bois d'origine si disponible (6/12 fl.)",
    notesLabel: "Remarque",
    qtyCol: "Qté",
    wineCol: "Cuvée / Vin",
    totalCol: "Total",
    subtotalLabel: "Sous-total",
    discountLabel: "Remise",
    freeWord: "GRATUIT",
    shippingLabel: "Livraison",
    totalExclLabel: "Total HTVA",
    vatRowLabel: "TVA (21%)",
    totalEurLabel: "TOTAL EUR",
    paymentInstrTitle: "INSTRUCTIONS DE PAIEMENT",
    sepaIbanLabel: "SEPA IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Bénéficiaire",
    sepaRefLabel: "Communication",
    pickupPayInstr:
      "Règlement sur place lors du retrait à Liedekerke (Bancontact / Payconiq / Espèces) après confirmation du rendez-vous.",
    onlinePayInstr:
      "Paiement en ligne initié via Stripe. Référence de commande à conserver ci-dessus.",
    footer:
      "WeVino - Jurgen De Weghe - Liedekerke, Belgium - jdeweghe@wevino.be - +32 475 39 87 55",
  },
  nl: {
    docTitle: "PROFORMA / BESTELBEVESTIGING",
    subtitle: "Grands Crus & Exclusieve Wijnen",
    bceLabel: "KBO / Ondernemingsnr.",
    refLabel: "Referentie",
    dateLabel: "Datum",
    buyerTitle: "KLANT",
    deliveryTitle: "LEVERING & OPTIES",
    companyLabel: "Bedrijf",
    vatLabel: "Btw-nr.",
    phoneLabel: "Tel",
    pickupText: "Afhaling in Liedekerke (op afspraak)",
    deliveryPrefix: "DPD-levering",
    parcelWord: "pakket",
    parcelsWord: "pakketten",
    paymentLabel: "Betaling",
    sepaMethod: "Voorafgaande SEPA-overschrijving",
    pickupPayMethod: "Betaling ter plaatse bij afhaling",
    onlineMethod: "Online betaling (Stripe)",
    giftBadge: "CADEAU: Geen prijzen in het pakket toevoegen",
    giftMsgLabel: "Cadeauboodschap",
    owcBadge: "OWC: Originele houten kist indien beschikbaar (6/12 fl.)",
    notesLabel: "Opmerking",
    qtyCol: "Aantal",
    wineCol: "Wijn",
    totalCol: "Totaal",
    subtotalLabel: "Subtotaal",
    discountLabel: "Korting",
    freeWord: "GRATIS",
    shippingLabel: "Verzending",
    totalExclLabel: "Totaal excl. btw",
    vatRowLabel: "Btw (21%)",
    totalEurLabel: "TOTAAL EUR",
    paymentInstrTitle: "BETALINGSINSTRUCTIES",
    sepaIbanLabel: "SEPA IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Begunstigde",
    sepaRefLabel: "Mededeling",
    pickupPayInstr:
      "Betaling ter plaatse bij afhaling in Liedekerke (Bancontact / Payconiq / Contant) na afspraakbevestiging.",
    onlinePayInstr:
      "Online betaling via Stripe. Bewaar uw bovenstaande bestelreferentie.",
    footer:
      "WeVino - Jurgen De Weghe - Liedekerke, Belgium - jdeweghe@wevino.be - +32 475 39 87 55",
  },
  en: {
    docTitle: "PROFORMA / ORDER CONFIRMATION",
    subtitle: "Grands Crus & Exclusive Wines",
    bceLabel: "BCE / KBO No.",
    refLabel: "Reference",
    dateLabel: "Date",
    buyerTitle: "BUYER",
    deliveryTitle: "DELIVERY & OPTIONS",
    companyLabel: "Company",
    vatLabel: "VAT No.",
    phoneLabel: "Phone",
    pickupText: "Cellar pickup - Liedekerke (by appointment)",
    deliveryPrefix: "DPD Delivery",
    parcelWord: "parcel",
    parcelsWord: "parcels",
    paymentLabel: "Payment",
    sepaMethod: "Advance SEPA bank transfer",
    pickupPayMethod: "On-site payment upon pickup",
    onlineMethod: "Online payment (Stripe)",
    giftBadge: "GIFT ORDER: Do not include prices in the parcel",
    giftMsgLabel: "Gift message",
    owcBadge: "OWC: Original wooden case packaging if available (6/12 btl.)",
    notesLabel: "Notes",
    qtyCol: "Qty",
    wineCol: "Wine",
    totalCol: "Total",
    subtotalLabel: "Subtotal",
    discountLabel: "Discount",
    freeWord: "FREE",
    shippingLabel: "Shipping",
    totalExclLabel: "Total excl. VAT",
    vatRowLabel: "VAT (21%)",
    totalEurLabel: "TOTAL EUR",
    paymentInstrTitle: "PAYMENT INSTRUCTIONS",
    sepaIbanLabel: "SEPA IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Beneficiary",
    sepaRefLabel: "Reference",
    pickupPayInstr:
      "On-site payment upon pickup in Liedekerke (Bancontact / Payconiq / Cash) once appointment is confirmed.",
    onlinePayInstr:
      "Online payment initiated via Stripe. Keep the order reference above for your records.",
    footer:
      "WeVino - Jurgen De Weghe - Liedekerke, Belgium - jdeweghe@wevino.be - +32 475 39 87 55",
  },
  de: {
    docTitle: "PROFORMA / BESTELLBESTÄTIGUNG",
    subtitle: "Grands Crus & Exklusive Weine",
    bceLabel: "ZDU / KBO-Nr.",
    refLabel: "Referenz",
    dateLabel: "Datum",
    buyerTitle: "KUNDE",
    deliveryTitle: "LIEFERUNG & OPTIONEN",
    companyLabel: "Firma",
    vatLabel: "USt-IdNr.",
    phoneLabel: "Tel.",
    pickupText: "Abholung im Weinkeller - Liedekerke (nach Termin)",
    deliveryPrefix: "DPD-Lieferung",
    parcelWord: "Paket",
    parcelsWord: "Pakete",
    paymentLabel: "Zahlungsart",
    sepaMethod: "SEPA-Vorabüberweisung",
    pickupPayMethod: "Zahlung vor Ort bei Abholung",
    onlineMethod: "Online-Zahlung (Stripe)",
    giftBadge: "GESCHENKBESTELLUNG: Keine Preise im Paket beilegen",
    giftMsgLabel: "Geschenknachricht",
    owcBadge: "OHK (OWC): Original-Holzkiste falls verfügbar (6/12 Fl.)",
    notesLabel: "Hinweis",
    qtyCol: "Menge",
    wineCol: "Wein",
    totalCol: "Gesamt",
    subtotalLabel: "Zwischensumme",
    discountLabel: "Rabatt",
    freeWord: "KOSTENLOS",
    shippingLabel: "Versand",
    totalExclLabel: "Gesamt exkl. MwSt.",
    vatRowLabel: "MwSt. (21%)",
    totalEurLabel: "GESAMT EUR",
    paymentInstrTitle: "ZAHLUNGSHINWEISE",
    sepaIbanLabel: "SEPA IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Begünstigter",
    sepaRefLabel: "Verwendungszweck",
    pickupPayInstr:
      "Zahlung vor Ort bei Abholung in Liedekerke (Bancontact / Payconiq / Bar) nach Terminbestätigung.",
    onlinePayInstr:
      "Online-Zahlung über Stripe eingeleitet. Bitte bewahren Sie die obige Bestellreferenz auf.",
    footer:
      "WeVino - Jurgen De Weghe - Liedekerke, Belgium - jdeweghe@wevino.be - +32 475 39 87 55",
  },
};

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeAscii(text);
  if (!safe) return [];
  const words = safe.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (font.widthOfTextAtSize(word, size) <= maxWidth) {
        current = word;
      } else {
        // Hard-split oversized token
        let slice = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(slice + ch, size) <= maxWidth) {
            slice += ch;
          } else {
            if (slice) lines.push(slice);
            slice = ch;
          }
        }
        current = slice;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateOrderInvoicePdf(
  input: OrderInvoicePdfInput
): Promise<Uint8Array> {
  const lang: PdfOrderLang =
    input.lang === "nl" || input.lang === "en" || input.lang === "de"
      ? input.lang
      : "fr";
  const c = PDF_COPY[lang];

  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSerifBold = await doc.embedFont(StandardFonts.TimesRomanBold);

  const burgundy = rgb(94 / 255, 23 / 255, 36 / 255); // #5E1724
  const gold = rgb(200 / 255, 162 / 255, 83 / 255); // #C8A253
  const cream = rgb(250 / 255, 246 / 255, 240 / 255); // #FAF6F0
  const ink = rgb(25 / 255, 13 / 255, 16 / 255); // #190D10
  const muted = rgb(91 / 255, 77 / 255, 80 / 255); // #5B4D50
  const border = rgb(226 / 255, 215 / 255, 200 / 255);

  const [pageW, pageH] = PageSizes.A4;
  const marginX = 48;
  const contentW = pageW - marginX * 2;

  const bce = sanitizeAscii(
    input.bceNumber ||
      process.env.WEVINO_BCE ||
      process.env.NEXT_PUBLIC_WEVINO_BCE ||
      "BE 0891.049.720"
  );
  const iban = sanitizeAscii(
    input.iban ?? (process.env.WEVINO_IBAN || "À compléter par WeVino")
  );
  const bic = sanitizeAscii(input.bic ?? (process.env.WEVINO_BIC || ""));
  const beneficiary = sanitizeAscii(
    input.beneficiary ?? (process.env.WEVINO_BENEFICIARY || "WeVino / Jurgen De Weghe")
  );
  const brandName = sanitizeAscii(input.brandName || "WEVINO");
  const founderName = sanitizeAscii(input.founderName || "Jurgen De Weghe");
  const cityCountry = sanitizeAscii(
    `${input.merchantCity || "Liedekerke"}, ${input.merchantCountry || "Belgium"}`
  );
  const contactEmail = sanitizeAscii(input.contactEmail || "jdeweghe@wevino.be");
  const contactPhone = sanitizeAscii(input.merchantPhone || "+32 475 39 87 55");
  const dynamicFooter = sanitizeAscii(
    `${brandName} - ${founderName} - ${cityCountry} - ${contactEmail} - ${contactPhone}`
  );

  const dateObj = input.dateIso ? new Date(input.dateIso) : new Date();
  const dateStr = Number.isNaN(dateObj.getTime())
    ? new Date().toISOString().slice(0, 10)
    : dateObj.toISOString().slice(0, 10);

  let page: PDFPage = doc.addPage(PageSizes.A4);
  let y = pageH - 44;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    opts: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb> } = {}
  ) => {
    const safe = sanitizeAscii(text);
    if (!safe) return;
    page.drawText(safe, {
      x,
      y: yPos,
      font: opts.font || fontRegular,
      size: opts.size || 9.5,
      color: opts.color || ink,
    });
  };

  const drawRight = (
    text: string,
    rightX: number,
    yPos: number,
    opts: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb> } = {}
  ) => {
    const safe = sanitizeAscii(text);
    if (!safe) return;
    const f = opts.font || fontRegular;
    const sz = opts.size || 9.5;
    const w = f.widthOfTextAtSize(safe, sz);
    page.drawText(safe, {
      x: rightX - w,
      y: yPos,
      font: f,
      size: sz,
      color: opts.color || ink,
    });
  };

  const addNewPage = () => {
    page = doc.addPage(PageSizes.A4);
    // Subtle top accent bar on continuation pages
    page.drawRectangle({ x: 0, y: pageH - 10, width: pageW, height: 10, color: burgundy });
    page.drawRectangle({ x: 0, y: pageH - 12, width: pageW, height: 2, color: gold });
    y = pageH - 44;
  };

  // Top decorative bands
  page.drawRectangle({ x: 0, y: pageH - 12, width: pageW, height: 12, color: burgundy });
  page.drawRectangle({ x: 0, y: pageH - 15, width: pageW, height: 3, color: gold });

  // Brand Header
  drawText(brandName, marginX, y, { font: fontSerifBold, size: 22, color: burgundy });
  drawText(c.subtitle, marginX, y - 14, { font: fontBold, size: 9.5, color: gold });

  drawRight(founderName, pageW - marginX, y + 4, { font: fontBold, size: 10, color: ink });
  drawRight(cityCountry, pageW - marginX, y - 8, {
    size: 8.5,
    color: muted,
  });
  drawRight(`${c.bceLabel} : ${bce}`, pageW - marginX, y - 20, {
    font: fontBold,
    size: 8.5,
    color: burgundy,
  });

  y -= 40;
  page.drawLine({
    start: { x: marginX, y },
    end: { x: pageW - marginX, y },
    thickness: 1,
    color: border,
  });

  // Document title & reference strip
  y -= 24;
  drawText(c.docTitle, marginX, y, { font: fontBold, size: 13, color: burgundy });
  drawRight(`${c.refLabel}: ${input.orderRef}`, pageW - marginX, y + 2, {
    font: fontBold,
    size: 10.5,
    color: ink,
  });
  drawRight(`${c.dateLabel}: ${dateStr}`, pageW - marginX, y - 11, {
    size: 8.5,
    color: muted,
  });

  y -= 28;

  // Buyer & Delivery Two-Column Cards
  const colGap = 14;
  const colW = (contentW - colGap) / 2;

  const buyerLines: string[] = [
    `${input.firstName} ${input.lastName}`,
    input.companyName ? `${c.companyLabel}: ${input.companyName}` : "",
    input.vatNumber ? `${c.vatLabel}: ${input.vatNumber}` : "",
    input.email,
    input.phone ? `${c.phoneLabel}: ${input.phone}` : "",
  ].filter(Boolean);

  const parcelCount = Math.max(1, Number(input.parcelCount) || 1);
  const parcelWord = parcelCount > 1 ? c.parcelsWord : c.parcelWord;
  const deliveryLine =
    input.receiveMethod === "pickup"
      ? c.pickupText
      : `${c.deliveryPrefix} ${input.country || "BE"} (${parcelCount} ${parcelWord})`;
  const addressLine =
    input.receiveMethod === "delivery"
      ? `${input.street || ""}, ${input.postalCode || ""} ${input.city || ""}`
      : "";
  const paymentStr =
    input.paymentMethod === "pickup_pay"
      ? c.pickupPayMethod
      : input.paymentMethod === "online"
      ? c.onlineMethod
      : c.sepaMethod;

  const deliveryRawLines: string[] = [
    deliveryLine,
    addressLine,
    `${c.paymentLabel}: ${paymentStr}`,
    input.isGift ? c.giftBadge : "",
    input.requestOwc ? c.owcBadge : "",
  ].filter(Boolean);

  const wrappedBuyer = buyerLines.flatMap((line) => wrapText(line, fontRegular, 8.8, colW - 20));
  const wrappedDelivery = deliveryRawLines.flatMap((line) =>
    wrapText(line, fontRegular, 8.8, colW - 20)
  );

  const maxCardLines = Math.max(wrappedBuyer.length, wrappedDelivery.length, 3);
  const cardHeight = 28 + maxCardLines * 12 + 8;

  page.drawRectangle({
    x: marginX,
    y: y - cardHeight,
    width: colW,
    height: cardHeight,
    color: cream,
    borderColor: border,
    borderWidth: 0.75,
  });
  page.drawRectangle({
    x: marginX + colW + colGap,
    y: y - cardHeight,
    width: colW,
    height: cardHeight,
    color: cream,
    borderColor: border,
    borderWidth: 0.75,
  });

  drawText(c.buyerTitle, marginX + 10, y - 15, { font: fontBold, size: 8, color: burgundy });
  wrappedBuyer.forEach((line, idx) => {
    drawText(line, marginX + 10, y - 29 - idx * 12, {
      font: idx === 0 ? fontBold : fontRegular,
      size: 8.8,
      color: ink,
    });
  });

  drawText(c.deliveryTitle, marginX + colW + colGap + 10, y - 15, {
    font: fontBold,
    size: 8,
    color: burgundy,
  });
  wrappedDelivery.forEach((line, idx) => {
    drawText(line, marginX + colW + colGap + 10, y - 29 - idx * 12, {
      font: idx === 0 ? fontBold : fontRegular,
      size: 8.8,
      color: ink,
    });
  });

  y -= cardHeight + 12;

  // Optional Gift Message / Order Notes
  const extraNotes: string[] = [];
  if (input.isGift && input.giftMessage?.trim()) {
    extraNotes.push(`${c.giftMsgLabel}: ${input.giftMessage.trim()}`);
  }
  if (input.notes?.trim()) {
    extraNotes.push(`${c.notesLabel}: ${input.notes.trim()}`);
  }
  if (extraNotes.length > 0) {
    const wrappedExtra = extraNotes.flatMap((line) =>
      wrapText(line, fontRegular, 8.8, contentW - 20)
    );
    const noteBoxH = 14 + wrappedExtra.length * 12;
    page.drawRectangle({
      x: marginX,
      y: y - noteBoxH,
      width: contentW,
      height: noteBoxH,
      color: cream,
      borderColor: gold,
      borderWidth: 0.75,
    });
    wrappedExtra.forEach((line, idx) => {
      drawText(line, marginX + 10, y - 15 - idx * 12, { size: 8.8, color: ink });
    });
    y -= noteBoxH + 14;
  }

  // Itemized Table Header
  const drawTableHeader = () => {
    page.drawRectangle({
      x: marginX,
      y: y - 22,
      width: contentW,
      height: 22,
      color: burgundy,
    });
    drawText(c.qtyCol, marginX + 10, y - 14.5, {
      font: fontBold,
      size: 8.8,
      color: rgb(1, 1, 1),
    });
    drawText(c.wineCol, marginX + 58, y - 14.5, {
      font: fontBold,
      size: 8.8,
      color: rgb(1, 1, 1),
    });
    drawRight(c.totalCol, pageW - marginX - 10, y - 14.5, {
      font: fontBold,
      size: 8.8,
      color: rgb(1, 1, 1),
    });
    y -= 24;
  };

  drawTableHeader();

  // Table Rows
  const nameColMaxW = contentW - 150;
  for (let i = 0; i < input.items.length; i++) {
    const item = input.items[i];
    const wrappedName = wrapText(item.name || "Vin", fontRegular, 9.2, nameColMaxW);
    const lines = wrappedName.length > 0 ? wrappedName : ["Vin"];
    const rowH = Math.max(20, 8 + lines.length * 12);

    if (y - rowH < 90) {
      addNewPage();
      drawTableHeader();
    }

    if (i % 2 === 1) {
      page.drawRectangle({
        x: marginX,
        y: y - rowH,
        width: contentW,
        height: rowH,
        color: cream,
      });
    }

    drawText(`${Math.max(1, Number(item.quantity) || 1)}x`, marginX + 10, y - 13, {
      font: fontBold,
      size: 9.2,
      color: burgundy,
    });

    lines.forEach((line, lineIdx) => {
      drawText(line, marginX + 58, y - 13 - lineIdx * 12, {
        font: lineIdx === 0 ? fontBold : fontRegular,
        size: 9.2,
        color: ink,
      });
    });

    const amountDisplay =
      item.lineTotal !== undefined && item.lineTotal !== ""
        ? formatPdfAmount(item.lineTotal)
        : formatPdfAmount(
            input.vatMode === "excl" || input.vatMode === "HTVA"
              ? item.lineExcl
              : item.lineIncl
          );

    drawRight(amountDisplay, pageW - marginX - 10, y - 13, {
      font: fontBold,
      size: 9.2,
      color: ink,
    });

    y -= rowH;
    page.drawLine({
      start: { x: marginX, y },
      end: { x: pageW - marginX, y },
      thickness: 0.5,
      color: border,
    });
  }

  // Ensure space for Totals + Payment Box + Footer
  if (y < 230) {
    addNewPage();
  }

  y -= 14;

  // Totals Breakdown (Right-aligned box)
  const totalsW = 240;
  const totalsX = pageW - marginX - totalsW;
  const vatTag =
    input.vatMode === "excl" || input.vatMode === "HTVA" ? "HTVA" : "TVAC";

  const breakdownRows: { label: string; value: string; bold?: boolean }[] = [];
  if (input.subtotalFormatted) {
    breakdownRows.push({
      label: `${c.subtotalLabel} (${vatTag})`,
      value: formatPdfAmount(input.subtotalFormatted),
    });
  }
  if (input.discountFormatted) {
    breakdownRows.push({
      label: input.couponCode
        ? `${c.discountLabel} (${sanitizeAscii(input.couponCode)})`
        : c.discountLabel,
      value: formatPdfAmount(input.discountFormatted),
    });
  }
  if (input.shippingFormatted || (input.couponCode && input.couponFreeShipping)) {
    breakdownRows.push({
      label:
        input.couponCode && input.couponFreeShipping
          ? `${c.shippingLabel} (${sanitizeAscii(input.couponCode)})`
          : c.shippingLabel,
      value:
        input.couponFreeShipping && !input.shippingFormatted
          ? c.freeWord
          : formatPdfAmount(input.shippingFormatted || c.freeWord),
    });
  }
  if (input.totalExclFormatted) {
    breakdownRows.push({
      label: c.totalExclLabel,
      value: formatPdfAmount(input.totalExclFormatted),
    });
  }
  if (input.vatFormatted) {
    breakdownRows.push({
      label: c.vatRowLabel,
      value: formatPdfAmount(input.vatFormatted),
    });
  }

  breakdownRows.forEach((row) => {
    drawText(row.label, totalsX, y, { size: 9, color: muted });
    drawRight(row.value, pageW - marginX - 6, y, { font: fontBold, size: 9, color: ink });
    y -= 14;
  });

  page.drawLine({
    start: { x: totalsX, y: y + 6 },
    end: { x: pageW - marginX, y: y + 6 },
    thickness: 1,
    color: burgundy,
  });

  const finalTotal =
    input.totalFormatted && input.totalFormatted.trim()
      ? formatPdfAmount(input.totalFormatted)
      : typeof input.totalInclEur === "number" && input.totalInclEur > 0
      ? `EUR ${input.totalInclEur.toFixed(2)}`
      : "-";

  drawText(c.totalEurLabel, totalsX, y - 8, { font: fontBold, size: 11, color: burgundy });
  drawRight(finalTotal, pageW - marginX - 6, y - 8, {
    font: fontBold,
    size: 11.5,
    color: burgundy,
  });

  y -= 32;

  // Payment Instructions Box
  const instrLines: string[] =
    input.paymentMethod === "pickup_pay"
      ? wrapText(c.pickupPayInstr, fontRegular, 9, contentW - 20)
      : input.paymentMethod === "online"
      ? wrapText(c.onlinePayInstr, fontRegular, 9, contentW - 20)
      : [
          `${c.sepaBeneficiaryLabel}: ${beneficiary}`,
          `${c.sepaIbanLabel}: ${iban}`,
          bic ? `${c.sepaBicLabel}: ${bic}` : "",
          `${c.sepaRefLabel}: ${input.orderRef}`,
        ].filter(Boolean);

  const instrH = 26 + instrLines.length * 13 + 6;
  page.drawRectangle({
    x: marginX,
    y: y - instrH,
    width: contentW,
    height: instrH,
    color: cream,
    borderColor: gold,
    borderWidth: 1,
  });
  drawText(c.paymentInstrTitle, marginX + 12, y - 16, {
    font: fontBold,
    size: 8.5,
    color: burgundy,
  });
  instrLines.forEach((line, idx) => {
    drawText(line, marginX + 12, y - 31 - idx * 13, {
      font: idx === 1 && input.paymentMethod === "sepa" ? fontBold : fontRegular,
      size: 9,
      color: ink,
    });
  });

  // Footer on last page
  page.drawLine({
    start: { x: marginX, y: 42 },
    end: { x: pageW - marginX, y: 42 },
    thickness: 0.5,
    color: border,
  });
  drawText(dynamicFooter, marginX, 28, { size: 7.8, color: muted });

  return doc.save();
}
