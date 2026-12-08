import { PDFDocument, PageSizes, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { signSepaQrOrderRef } from "@/lib/epc-qr";
import type { WeVinoBusinessConfig } from "@/lib/wevino-config-types";
import { COUNTRY_OPTIONS } from "@/utils/shipping";

export type WeVinoOrderLang = "fr" | "nl" | "en" | "de";

export interface WeVinoOrderPdfItem {
  name: string;
  quantity: number;
  unitPriceInclEur?: number;
  unitPriceExclEur?: number;
  lineInclEur?: number;
  lineExclEur?: number;
  vatRatePercent?: number;
  lineTotal?: string;
}

export interface WeVinoOrderPdfInput {
  orderRef: string;
  lang?: WeVinoOrderLang;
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
  deliveryCountry?: string;
  deliveryStreet?: string;
  deliveryPostalCode?: string;
  deliveryCity?: string;
  parcelCount?: number;
  paymentMethod: "sepa" | "pickup_pay" | "online" | string;
  paymentStatus?: "paid" | "pending" | "failed" | "canceled" | "expired" | string;
  molliePaymentId?: string;
  mollieMethod?: string;
  vatMode?: "incl" | "excl" | "TVAC" | "HTVA";
  vatRatePercent?: number;
  subtotalInclEur?: number;
  subtotalExclEur?: number;
  shippingInclEur?: number;
  shippingExclEur?: number;
  discountInclEur?: number;
  discountExclEur?: number;
  couponCode?: string;
  couponFreeShipping?: boolean;
  totalExclEur?: number;
  vatAmountEur?: number;
  totalInclEur?: number;
  subtotalFormatted?: string;
  shippingFormatted?: string;
  totalExclFormatted?: string;
  vatFormatted?: string;
  totalFormatted?: string;
  isGift?: boolean;
  giftMessage?: string;
  requestOwc?: boolean;
  notes?: string;
  items: WeVinoOrderPdfItem[];
  bceNumber?: string;
  iban?: string;
  bic?: string;
  beneficiary?: string;
  brandName?: string;
  founderName?: string;
  merchantStreet?: string;
  merchantPostalCode?: string;
  merchantCity?: string;
  merchantCountry?: string;
  contactEmail?: string;
  merchantPhone?: string;
  siteUrl?: string;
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
  return mapped
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function resolveOrderLang(value: unknown): WeVinoOrderLang {
  const s = String(value || "").trim().toLowerCase().slice(0, 2);
  if (s === "nl" || s === "en" || s === "de") return s;
  return "fr";
}

export function escapeHtml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Parses a localized EUR price string (`€120,00`, `EUR 120.00`) or number to a finite float.
 */
export function parseNumericEur(value: string | number | undefined): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const str = sanitizeAscii(String(value ?? "")).trim();
  if (!str || str === "-") return null;
  if (/^(gratuit|gratis|free|kostenlos)$/i.test(str)) return 0;
  const cleaned = str.replace(/[^0-9.,-]/g, "");
  if (!cleaned) return null;
  // Handle European decimal comma vs dot
  let normalized = cleaned;
  if (cleaned.includes(",") && cleaned.includes(".")) {
    normalized =
      cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")
        ? cleaned.replace(/\./g, "").replace(",", ".")
        : cleaned.replace(/,/g, "");
  } else if (cleaned.includes(",")) {
    normalized = cleaned.replace(",", ".");
  }
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

export function formatPdfAmount(value: string | number | undefined): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return `EUR ${value.toFixed(2)}`;
  }
  const parsed = parseNumericEur(value);
  if (parsed !== null) {
    return `EUR ${parsed.toFixed(2)}`;
  }
  const raw = sanitizeAscii(String(value ?? "").trim());
  return raw || "-";
}

export function formatEurDisplay(amount: number): string {
  return `€${amount.toFixed(2).replace(".", ",")}`;
}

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

const toAsciiCountryLabels = (
  labels: Record<WeVinoOrderLang, string>
): Record<WeVinoOrderLang, string> => ({
  fr: labels.fr.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  nl: labels.nl.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  en: labels.en.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  de: labels.de.normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
});

const COUNTRY_NAMES: Record<string, Record<WeVinoOrderLang, string>> = {
  ...Object.fromEntries(
    COUNTRY_OPTIONS.map((opt) => [opt.code, toAsciiCountryLabels(opt.label)])
  ),
  GB: {
    fr: "Royaume-Uni",
    nl: "Verenigd Koninkrijk",
    en: "United Kingdom",
    de: "Vereinigtes Konigreich",
  },
  CH: { fr: "Suisse", nl: "Zwitserland", en: "Switzerland", de: "Schweiz" },
};

function getLocalizedCountry(codeOrName: string | undefined, lang: WeVinoOrderLang): string {
  const raw = String(codeOrName || "BE").trim();
  const upper = raw.toUpperCase();
  return COUNTRY_NAMES[upper]?.[lang] || raw || "BE";
}

interface PdfLangCopy {
  invoiceTitle: string;
  proformaTitle: string;
  subtitle: string;
  sellerLabel: string;
  bceLabel: string;
  bceOmittedNote: string;
  refLabel: string;
  dateLabel: string;
  statusLabel: string;
  statusPaid: string;
  statusPendingSepa: string;
  statusPayOnPickup: string;
  buyerTitle: string;
  contactLabel: string;
  vatLabel: string;
  phoneLabel: string;
  billingAddrLabel: string;
  deliveryTitle: string;
  pickupText: string;
  deliveryPrefix: string;
  parcelWord: string;
  parcelsWord: string;
  paymentLabel: string;
  sepaMethod: string;
  pickupPayMethod: string;
  onlineMethod: string;
  giftNote: string;
  giftMsgLabel: string;
  owcBadge: string;
  notesLabel: string;
  qtyCol: string;
  descCol: string;
  unitExclCol: string;
  vatPctCol: string;
  lineExclCol: string;
  lineInclCol: string;
  subtotalExclLabel: string;
  shippingLabel: string;
  freeWord: string;
  discountLabel: string;
  inclVatShort: string;
  totalExclLabel: string;
  vatRowLabel: (pct: number) => string;
  totalEurLabel: string;
  paymentInstrTitle: string;
  sepaIbanLabel: string;
  sepaBicLabel: string;
  sepaBeneficiaryLabel: string;
  sepaRefLabel: string;
  sepaIbanOmitted: string;
  pickupPayInstr: string;
  paidOnlineInstr: (method: string, id: string) => string;
  legalVatNote: (bceDisplay: string, vatRate: number) => string;
}

const PDF_COPY: Record<WeVinoOrderLang, PdfLangCopy> = {
  fr: {
    invoiceTitle: "CONFIRMATION DE COMMANDE",
    proformaTitle: "CONFIRMATION DE COMMANDE",
    subtitle: "Grands Crus & Vins Exclusifs",
    sellerLabel: "VENDEUR",
    bceLabel: "BCE / TVA",
    bceOmittedNote: "A completer localement (sur demande)",
    refLabel: "N° Commande",
    dateLabel: "Date",
    statusLabel: "Statut paiement",
    statusPaid: "PAYE (PAID)",
    statusPendingSepa: "EN ATTENTE SEPA (PENDING SEPA)",
    statusPayOnPickup: "PAIEMENT AU RETRAIT (PAY ON PICKUP)",
    buyerTitle: "CLIENT / COORDONNEES",
    contactLabel: "Contact",
    vatLabel: "N° TVA / BTW",
    phoneLabel: "Tel",
    billingAddrLabel: "Adresse",
    deliveryTitle: "LIVRAISON & MODALITES",
    pickupText: "Retrait gratuit au chai - sur rendez-vous",
    deliveryPrefix: "Livraison DPD",
    parcelWord: "colis",
    parcelsWord: "colis",
    paymentLabel: "Paiement",
    sepaMethod: "Virement bancaire SEPA anticipe",
    pickupPayMethod: "Paiement sur place au retrait",
    onlineMethod: "Paiement en ligne (Stripe)",
    giftNote: "Cadeau : prix masques sur bon de livraison / colis.",
    giftMsgLabel: "Message cadeau",
    owcBadge: "OWC : Caisse bois d'origine demandee si disponible (6/12 fl.)",
    notesLabel: "Remarque",
    qtyCol: "Qte",
    descCol: "Description",
    unitExclCol: "P.U. HTVA",
    vatPctCol: "TVA",
    lineExclCol: "Total HTVA",
    lineInclCol: "Total TVAC",
    subtotalExclLabel: "Sous-total articles HTVA",
    shippingLabel: "Livraison",
    freeWord: "GRATUIT",
    discountLabel: "Remise",
    inclVatShort: "TVAC",
    totalExclLabel: "Total HTVA",
    vatRowLabel: (pct) => `TVA belge (${pct}%)`,
    totalEurLabel: "TOTAL TVAC EUR",
    paymentInstrTitle: "MENTIONS DE REGLEMENT",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Beneficiaire",
    sepaRefLabel: "Communication",
    sepaIbanOmitted: "Coordonnees SEPA transmises par e-mail apres verification du stock.",
    pickupPayInstr:
      "Reglement sur place lors du retrait a Liedekerke (Bancontact / Payconiq / Especes) apres confirmation du rendez-vous.",
    paidOnlineInstr: (method, id) =>
      `Confirmation de commande payee en ligne${method ? ` (${method})` : ""}${id ? ` - Ref. ${id}` : ""}.`,
    legalVatNote: (bceDisplay, vatRate) =>
      `Confirmation de commande (TVA belge ${vatRate}%). Facture fiscale B2B (Peppol) emise separement. Vendeur : ${bceDisplay}.`,
  },
  nl: {
    invoiceTitle: "BESTELBEVESTIGING",
    proformaTitle: "BESTELBEVESTIGING",
    subtitle: "Grands Crus & Exclusieve Wijnen",
    sellerLabel: "VERKOPER",
    bceLabel: "KBO / Btw-nr.",
    bceOmittedNote: "Lokaal aan te vullen (op aanvraag)",
    refLabel: "Bestelnummer",
    dateLabel: "Datum",
    statusLabel: "Betaalstatus",
    statusPaid: "BETAALD (PAID)",
    statusPendingSepa: "IN AFWACHTING SEPA (PENDING SEPA)",
    statusPayOnPickup: "BETALING BIJ AFHALING (PAY ON PICKUP)",
    buyerTitle: "KLANT / GEGEVENS",
    contactLabel: "Contact",
    vatLabel: "Btw-nummer",
    phoneLabel: "Tel",
    billingAddrLabel: "Adres",
    deliveryTitle: "LEVERING & MODALITEITEN",
    pickupText: "Gratis afhaling - op afspraak",
    deliveryPrefix: "DPD-levering",
    parcelWord: "pakket",
    parcelsWord: "pakketten",
    paymentLabel: "Betaalmethode",
    sepaMethod: "Voorafgaande SEPA-overschrijving",
    pickupPayMethod: "Betaling ter plaatse bij afhaling",
    onlineMethod: "Online betaling (Stripe)",
    giftNote: "Cadeau: prijzen verborgen op pakbon / pakket.",
    giftMsgLabel: "Cadeauboodschap",
    owcBadge: "OWC: Originele houten kist gevraagd indien beschikbaar (6/12 fl.)",
    notesLabel: "Opmerking",
    qtyCol: "Aant.",
    descCol: "Omschrijving",
    unitExclCol: "Eenheid excl.",
    vatPctCol: "Btw",
    lineExclCol: "Totaal excl.",
    lineInclCol: "Totaal incl.",
    subtotalExclLabel: "Subtotaal artikelen excl. btw",
    shippingLabel: "Verzending",
    freeWord: "GRATIS",
    discountLabel: "Korting",
    inclVatShort: "incl. btw",
    totalExclLabel: "Totaal excl. btw",
    vatRowLabel: (pct) => `Belgische btw (${pct}%)`,
    totalEurLabel: "TOTAAL INCL. BTW EUR",
    paymentInstrTitle: "BETALINGSGEGEVENS",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Begunstigde",
    sepaRefLabel: "Mededeling",
    sepaIbanOmitted: "SEPA-gegevens worden per e-mail bezorgd na voorraadcontrole.",
    pickupPayInstr:
      "Betaling ter plaatse bij afhaling in Liedekerke (Bancontact / Payconiq / Contant) na afspraakbevestiging.",
    paidOnlineInstr: (method, id) =>
      `Bestelbon volledig voldaan via online betaling${method ? ` (${method})` : ""}${id ? ` - Ref. ${id}` : ""}.`,
    legalVatNote: (bceDisplay, vatRate) =>
      `Bestelbon (Belgische btw ${vatRate}%). Officiele B2B-factuur (Peppol) wordt apart bezorgd. Verkoper: ${bceDisplay}.`,
  },
  en: {
    invoiceTitle: "ORDER CONFIRMATION",
    proformaTitle: "ORDER CONFIRMATION",
    subtitle: "Grands Crus & Exclusive Wines",
    sellerLabel: "SELLER",
    bceLabel: "BCE/KBO / VAT",
    bceOmittedNote: "To be completed locally (on request)",
    refLabel: "Order No.",
    dateLabel: "Date",
    statusLabel: "Payment Status",
    statusPaid: "PAID",
    statusPendingSepa: "PENDING SEPA",
    statusPayOnPickup: "PAY ON PICKUP",
    buyerTitle: "CUSTOMER / DETAILS",
    contactLabel: "Contact",
    vatLabel: "VAT No.",
    phoneLabel: "Phone",
    billingAddrLabel: "Address",
    deliveryTitle: "DELIVERY & DETAILS",
    pickupText: "Free cellar pickup - by appointment",
    deliveryPrefix: "DPD Delivery",
    parcelWord: "parcel",
    parcelsWord: "parcels",
    paymentLabel: "Payment Method",
    sepaMethod: "Advance SEPA bank transfer",
    pickupPayMethod: "On-site payment upon pickup",
    onlineMethod: "Online payment (Stripe)",
    giftNote: "Gift: prices hidden on packing slip / parcel.",
    giftMsgLabel: "Gift message",
    owcBadge: "OWC: Original wooden case packaging requested if available (6/12 btl.)",
    notesLabel: "Notes",
    qtyCol: "Qty",
    descCol: "Description",
    unitExclCol: "Unit Excl.",
    vatPctCol: "VAT",
    lineExclCol: "Total Excl.",
    lineInclCol: "Total Incl.",
    subtotalExclLabel: "Items Subtotal Excl. VAT",
    shippingLabel: "Delivery",
    freeWord: "FREE",
    discountLabel: "Discount",
    inclVatShort: "incl. VAT",
    totalExclLabel: "Total Excl. VAT",
    vatRowLabel: (pct) => `Belgian VAT (${pct}%)`,
    totalEurLabel: "TOTAL INCL. VAT EUR",
    paymentInstrTitle: "PAYMENT DETAILS",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Beneficiary",
    sepaRefLabel: "Reference",
    sepaIbanOmitted: "SEPA bank details will be sent by email after stock confirmation.",
    pickupPayInstr:
      "On-site payment upon pickup in Liedekerke (Bancontact / Payconiq / Cash) once appointment is confirmed.",
    paidOnlineInstr: (method, id) =>
      `Order confirmation paid in full via online payment${method ? ` (${method})` : ""}${id ? ` - Ref. ${id}` : ""}.`,
    legalVatNote: (bceDisplay, vatRate) =>
      `Order confirmation (Belgian VAT ${vatRate}%). Official B2B tax invoice (Peppol) issued separately. Seller: ${bceDisplay}.`,
  },
  de: {
    invoiceTitle: "BESTELLBESTATIGUNG",
    proformaTitle: "BESTELLBESTATIGUNG",
    subtitle: "Grands Crus & Exklusive Weine",
    sellerLabel: "VERKAEUFER",
    bceLabel: "ZDU / USt-IdNr.",
    bceOmittedNote: "Lokal zu ergaenzen (auf Anfrage)",
    refLabel: "Bestellnummer",
    dateLabel: "Datum",
    statusLabel: "Zahlungsstatus",
    statusPaid: "BEZAHLT (PAID)",
    statusPendingSepa: "SEPA AUSSTEHEND (PENDING SEPA)",
    statusPayOnPickup: "ZAHLUNG BEI ABHOLUNG (PAY ON PICKUP)",
    buyerTitle: "KUNDE / DATEN",
    contactLabel: "Kontakt",
    vatLabel: "USt-IdNr.",
    phoneLabel: "Tel.",
    billingAddrLabel: "Adresse",
    deliveryTitle: "LIEFERUNG & DETAILS",
    pickupText: "Kostenlose Abholung im Weinkeller - nach Termin",
    deliveryPrefix: "DPD-Lieferung",
    parcelWord: "Paket",
    parcelsWord: "Pakete",
    paymentLabel: "Zahlungsart",
    sepaMethod: "SEPA-Vorabueberweisung",
    pickupPayMethod: "Zahlung vor Ort bei Abholung",
    onlineMethod: "Online-Zahlung (Stripe)",
    giftNote: "Geschenk: Preise auf Lieferschein / Paket ausgeblendet.",
    giftMsgLabel: "Geschenknachricht",
    owcBadge: "OHK (OWC): Original-Holzkiste falls verfuegbar (6/12 Fl.)",
    notesLabel: "Hinweis",
    qtyCol: "Menge",
    descCol: "Beschreibung",
    unitExclCol: "Einzel exkl.",
    vatPctCol: "MwSt.",
    lineExclCol: "Gesamt exkl.",
    lineInclCol: "Gesamt inkl.",
    subtotalExclLabel: "Zwischensumme exkl. MwSt.",
    shippingLabel: "Versand",
    freeWord: "KOSTENLOS",
    discountLabel: "Rabatt",
    inclVatShort: "inkl. MwSt.",
    totalExclLabel: "Gesamt exkl. MwSt.",
    vatRowLabel: (pct) => `Belgische MwSt. (${pct}%)`,
    totalEurLabel: "GESAMT INKL. MWST. EUR",
    paymentInstrTitle: "ZAHLUNGSHINWEISE",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaBeneficiaryLabel: "Beguenstigter",
    sepaRefLabel: "Verwendungszweck",
    sepaIbanOmitted: "SEPA-Bankdaten folgen per E-Mail nach Bestandspruefung.",
    pickupPayInstr:
      "Zahlung vor Ort bei Abholung in Liedekerke (Bancontact / Payconiq / Bar) nach Terminbestaetigung.",
    paidOnlineInstr: (method, id) =>
      `Bestellbestatigung vollstaendig per Online-Zahlung beglichen${method ? ` (${method})` : ""}${id ? ` - Ref. ${id}` : ""}.`,
    legalVatNote: (bceDisplay, vatRate) =>
      `Bestellbestatigung (Belgische MwSt. ${vatRate}%). Offizielle B2B-Rechnung (Peppol) wird separat erstellt. Verkaeufer: ${bceDisplay}.`,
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

/**
 * Generates a Belgian legal invoice / proforma PDF (pdf-lib) with full Seller,
 * B2C/B2B Buyer, VAT breakdown, Payment Status, and Gift/OWC handling.
 */
export async function generateWeVinoOrderPdfBytes(
  input: WeVinoOrderPdfInput
): Promise<Uint8Array> {
  const lang = resolveOrderLang(input.lang);
  const c = PDF_COPY[lang];
  const vatRate =
    Number.isFinite(Number(input.vatRatePercent)) && Number(input.vatRatePercent) >= 0
      ? Number(input.vatRatePercent)
      : 21;
  const vatDivisor = 1 + vatRate / 100;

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
  const paidGreen = rgb(23 / 255, 107 / 255, 74 / 255);

  const [pageW, pageH] = PageSizes.A4;
  const marginX = 44;
  const contentW = pageW - marginX * 2;

  const bceRaw = sanitizeAscii(
    input.bceNumber ||
      process.env.WEVINO_BCE ||
      process.env.NEXT_PUBLIC_WEVINO_BCE ||
      "BE 0891.049.720"
  );
  const bceDisplay = bceRaw || c.bceOmittedNote;
  const iban = sanitizeAscii(input.iban ?? (process.env.WEVINO_IBAN || ""));
  const bic = sanitizeAscii(input.bic ?? (process.env.WEVINO_BIC || ""));
  const beneficiary = sanitizeAscii(
    input.beneficiary ?? (process.env.WEVINO_BENEFICIARY || "WeVino / Jurgen De Weghe")
  );
  const brandName = sanitizeAscii(input.brandName || "WEVINO");
  const founderName = sanitizeAscii(input.founderName || "Jurgen De Weghe");
  const merchantStreet = sanitizeAscii(input.merchantStreet || "Ed. Schelfhoutstraat 172");
  const merchantPostal = sanitizeAscii(input.merchantPostalCode || "1770");
  const merchantCity = sanitizeAscii(input.merchantCity || "Liedekerke");
  const merchantCountry = sanitizeAscii(input.merchantCountry || "Belgium");
  const sellerAddressLine = [
    merchantStreet,
    `${merchantPostal} ${merchantCity}`.trim(),
    merchantCountry,
  ]
    .filter(Boolean)
    .join(", ");
  const contactEmail = sanitizeAscii(input.contactEmail || "jdeweghe@wevino.be");
  const contactPhone = sanitizeAscii(input.merchantPhone || "+32 475 39 87 55");
  const siteDisplay = sanitizeAscii(
    (input.siteUrl || "www.wevino.be").replace(/^https?:\/\//i, "")
  );

  const isPaid = String(input.paymentStatus || "").toLowerCase() === "paid";
  const docTitle = isPaid ? c.invoiceTitle : c.proformaTitle;
  const statusLabel = isPaid
    ? c.statusPaid
    : input.paymentMethod === "pickup_pay"
    ? c.statusPayOnPickup
    : c.statusPendingSepa;

  const dateObj = input.dateIso ? new Date(input.dateIso) : new Date();
  const dateStr = Number.isNaN(dateObj.getTime())
    ? new Date().toISOString().slice(0, 10)
    : dateObj.toISOString().slice(0, 10);

  let page: PDFPage = doc.addPage(PageSizes.A4);
  let y = pageH - 38;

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
      size: opts.size || 9,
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
    const sz = opts.size || 9;
    const w = f.widthOfTextAtSize(safe, sz);
    page.drawText(safe, {
      x: rightX - w,
      y: yPos,
      font: f,
      size: sz,
      color: opts.color || ink,
    });
  };

  const drawFooterOnPage = (targetPage: PDFPage) => {
    targetPage.drawLine({
      start: { x: marginX, y: 42 },
      end: { x: pageW - marginX, y: 42 },
      thickness: 0.5,
      color: border,
    });
    const line1 = sanitizeAscii(
      `${brandName} - ${founderName} - ${sellerAddressLine} - ${contactEmail} - ${contactPhone}`
    );
    const line2 = sanitizeAscii(c.legalVatNote(`${c.bceLabel}: ${bceDisplay}`, vatRate));
    targetPage.drawText(line1, { x: marginX, y: 30, font: fontRegular, size: 7.4, color: muted });
    targetPage.drawText(line2, { x: marginX, y: 20, font: fontRegular, size: 7.2, color: muted });
  };

  const addNewPage = () => {
    drawFooterOnPage(page);
    page = doc.addPage(PageSizes.A4);
    page.drawRectangle({ x: 0, y: pageH - 10, width: pageW, height: 10, color: burgundy });
    page.drawRectangle({ x: 0, y: pageH - 12, width: pageW, height: 2, color: gold });
    y = pageH - 38;
  };

  // Top decorative bands
  page.drawRectangle({ x: 0, y: pageH - 12, width: pageW, height: 12, color: burgundy });
  page.drawRectangle({ x: 0, y: pageH - 15, width: pageW, height: 3, color: gold });

  // Brand & Seller Header
  drawText(brandName, marginX, y, { font: fontSerifBold, size: 22, color: burgundy });
  drawText(c.subtitle, marginX, y - 14, { font: fontBold, size: 9, color: gold });
  drawText(siteDisplay, marginX, y - 26, { size: 8, color: muted });

  drawRight(`${brandName} - ${founderName}`, pageW - marginX, y + 4, {
    font: fontBold,
    size: 9.5,
    color: ink,
  });
  drawRight(sellerAddressLine, pageW - marginX, y - 8, { size: 8.2, color: muted });
  drawRight(`${contactEmail} | ${contactPhone}`, pageW - marginX, y - 19, {
    size: 8.2,
    color: muted,
  });
  drawRight(`${c.bceLabel} : ${bceDisplay}`, pageW - marginX, y - 30, {
    font: fontBold,
    size: 8.2,
    color: burgundy,
  });

  y -= 44;
  page.drawLine({
    start: { x: marginX, y },
    end: { x: pageW - marginX, y },
    thickness: 1,
    color: border,
  });

  // Document Title, Payment Status & Sequential Ref
  y -= 22;
  drawText(docTitle, marginX, y, { font: fontBold, size: 15, color: burgundy });
  drawText(`${c.statusLabel}: ${statusLabel}`, marginX, y - 14, {
    font: fontBold,
    size: 8.8,
    color: isPaid ? paidGreen : burgundy,
  });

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

  // Two-column Buyer (Billing) & Delivery Cards
  const colGap = 12;
  const colW = (contentW - colGap) / 2;

  const fullName = `${input.firstName || ""} ${input.lastName || ""}`.trim();
  const cleanCompany = String(input.companyName || "").trim();
  const cleanVat = String(input.vatNumber || "").trim();
  const billingCountryName = getLocalizedCountry(input.country, lang);
  const billingAddressParts = [
    String(input.street || "").trim(),
    `${String(input.postalCode || "").trim()} ${String(input.city || "").trim()}`.trim(),
    billingCountryName,
  ].filter(Boolean);
  const hasBillingStreet = Boolean(String(input.street || "").trim() || String(input.city || "").trim());

  const buyerLines: string[] = [];
  if (cleanCompany) {
    buyerLines.push(cleanCompany);
    if (fullName) buyerLines.push(`${c.contactLabel}: ${fullName}`);
  } else if (fullName) {
    buyerLines.push(fullName);
  }
  if (cleanVat) {
    buyerLines.push(`${c.vatLabel}: ${cleanVat}`);
  }
  if (hasBillingStreet) {
    buyerLines.push(billingAddressParts.join(", "));
  }
  if (input.email) buyerLines.push(input.email);
  if (input.phone) buyerLines.push(`${c.phoneLabel}: ${input.phone}`);

  const parcelCount = Math.max(1, Number(input.parcelCount) || 1);
  const parcelWord = parcelCount > 1 ? c.parcelsWord : c.parcelWord;
  const delCountryName = getLocalizedCountry(input.deliveryCountry || input.country, lang);
  const delStreet = String(input.deliveryStreet || input.street || "").trim();
  const delPostal = String(input.deliveryPostalCode || input.postalCode || "").trim();
  const delCity = String(input.deliveryCity || input.city || "").trim();

  const deliveryLine =
    input.receiveMethod === "pickup"
      ? `${c.pickupText} (${merchantCity})`
      : `${c.deliveryPrefix} ${delCountryName} (${parcelCount} ${parcelWord})`;
  const deliveryAddressLine =
    input.receiveMethod === "pickup"
      ? sellerAddressLine
      : [delStreet, `${delPostal} ${delCity}`.trim(), delCountryName].filter(Boolean).join(", ");

  const paymentStr =
    input.paymentMethod === "pickup_pay"
      ? c.pickupPayMethod
      : input.paymentMethod === "online"
      ? `${c.onlineMethod}${input.mollieMethod ? ` (${input.mollieMethod})` : ""}`
      : c.sepaMethod;

  const deliveryRawLines: string[] = [
    deliveryLine,
    deliveryAddressLine,
    `${c.paymentLabel}: ${paymentStr}`,
    `${c.statusLabel}: ${statusLabel}`,
    input.requestOwc ? c.owcBadge : "",
  ].filter(Boolean);

  const wrappedBuyer = buyerLines.flatMap((line) => wrapText(line, fontRegular, 8.4, colW - 18));
  const wrappedDelivery = deliveryRawLines.flatMap((line) =>
    wrapText(line, fontRegular, 8.4, colW - 18)
  );

  const maxCardLines = Math.max(wrappedBuyer.length, wrappedDelivery.length, 3);
  const cardHeight = 26 + maxCardLines * 11.5 + 8;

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

  drawText(c.buyerTitle, marginX + 9, y - 14, { font: fontBold, size: 7.8, color: burgundy });
  wrappedBuyer.forEach((line, idx) => {
    drawText(line, marginX + 9, y - 27 - idx * 11.5, {
      font: idx === 0 ? fontBold : fontRegular,
      size: 8.4,
      color: ink,
    });
  });

  drawText(c.deliveryTitle, marginX + colW + colGap + 9, y - 14, {
    font: fontBold,
    size: 7.8,
    color: burgundy,
  });
  wrappedDelivery.forEach((line, idx) => {
    drawText(line, marginX + colW + colGap + 9, y - 27 - idx * 11.5, {
      font: idx === 0 ? fontBold : fontRegular,
      size: 8.4,
      color: ink,
    });
  });

  y -= cardHeight + 10;

  // Optional Gift Packing Note / Gift Message / Order Notes (prices on invoice remain intact!)
  const extraNotes: string[] = [];
  if (input.isGift) {
    extraNotes.push(c.giftNote);
    if (input.giftMessage?.trim()) {
      extraNotes.push(`${c.giftMsgLabel}: "${input.giftMessage.trim()}"`);
    }
  }
  if (input.notes?.trim()) {
    extraNotes.push(`${c.notesLabel}: ${input.notes.trim()}`);
  }
  if (extraNotes.length > 0) {
    const wrappedExtra = extraNotes.flatMap((line) =>
      wrapText(line, fontRegular, 8.4, contentW - 18)
    );
    const noteBoxH = 12 + wrappedExtra.length * 11.5;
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
      drawText(line, marginX + 9, y - 14 - idx * 11.5, { size: 8.4, color: ink });
    });
    y -= noteBoxH + 12;
  }

  // Table Column X coordinates (within contentW = ~507pt)
  const colQtyX = marginX + 6;
  const colDescX = marginX + 38;
  const descMaxW = 205;
  const colUnitExclRightX = marginX + 312;
  const colVatPctRightX = marginX + 354;
  const colLineExclRightX = marginX + 424;
  const colLineInclRightX = pageW - marginX - 6;

  const drawTableHeader = () => {
    page.drawRectangle({
      x: marginX,
      y: y - 21,
      width: contentW,
      height: 21,
      color: burgundy,
    });
    drawText(c.qtyCol, colQtyX, y - 14, { font: fontBold, size: 8.2, color: rgb(1, 1, 1) });
    drawText(c.descCol, colDescX, y - 14, { font: fontBold, size: 8.2, color: rgb(1, 1, 1) });
    drawRight(c.unitExclCol, colUnitExclRightX, y - 14, {
      font: fontBold,
      size: 8.2,
      color: rgb(1, 1, 1),
    });
    drawRight(c.vatPctCol, colVatPctRightX, y - 14, {
      font: fontBold,
      size: 8.2,
      color: rgb(1, 1, 1),
    });
    drawRight(c.lineExclCol, colLineExclRightX, y - 14, {
      font: fontBold,
      size: 8.2,
      color: rgb(1, 1, 1),
    });
    drawRight(c.lineInclCol, colLineInclRightX, y - 14, {
      font: fontBold,
      size: 8.2,
      color: rgb(1, 1, 1),
    });
    y -= 22;
  };

  drawTableHeader();

  let computedSubExcl = 0;
  let computedSubIncl = 0;

  for (let i = 0; i < input.items.length; i++) {
    const item = input.items[i];
    const qty = Math.max(1, Number(item.quantity) || 1);
    const itemVat =
      Number.isFinite(Number(item.vatRatePercent)) && Number(item.vatRatePercent) >= 0
        ? Number(item.vatRatePercent)
        : vatRate;
    const itemDivisor = 1 + itemVat / 100;

    let lineIncl =
      typeof item.lineInclEur === "number" && Number.isFinite(item.lineInclEur)
        ? item.lineInclEur
        : null;
    let lineExcl =
      typeof item.lineExclEur === "number" && Number.isFinite(item.lineExclEur)
        ? item.lineExclEur
        : null;
    let unitExcl =
      typeof item.unitPriceExclEur === "number" && Number.isFinite(item.unitPriceExclEur)
        ? item.unitPriceExclEur
        : null;

    if (lineIncl === null && typeof item.unitPriceInclEur === "number") {
      lineIncl = Number((item.unitPriceInclEur * qty).toFixed(2));
    }
    if (lineIncl === null && lineExcl !== null) {
      lineIncl = Number((lineExcl * itemDivisor).toFixed(2));
    }
    if (lineIncl === null && item.lineTotal) {
      const parsed = parseNumericEur(item.lineTotal);
      if (parsed !== null) {
        if (input.vatMode === "excl" || input.vatMode === "HTVA") {
          lineExcl = Number(parsed.toFixed(2));
          lineIncl = Number((lineExcl * itemDivisor).toFixed(2));
        } else {
          lineIncl = Number(parsed.toFixed(2));
        }
      }
    }
    if (lineExcl === null && lineIncl !== null) {
      lineExcl = Number((lineIncl / itemDivisor).toFixed(2));
    }
    if (unitExcl === null && lineExcl !== null) {
      unitExcl = Number((lineExcl / qty).toFixed(2));
    }

    computedSubIncl += lineIncl || 0;
    computedSubExcl += lineExcl || 0;

    const wrappedName = wrapText(item.name || "Vin", fontRegular, 8.6, descMaxW);
    const lines = wrappedName.length > 0 ? wrappedName : ["Vin"];
    const rowH = Math.max(20, 8 + lines.length * 11.5);

    if (y - rowH < 95) {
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

    drawText(`${qty}x`, colQtyX, y - 13, { font: fontBold, size: 8.6, color: burgundy });

    lines.forEach((line, lineIdx) => {
      drawText(line, colDescX, y - 13 - lineIdx * 11.5, {
        font: lineIdx === 0 ? fontBold : fontRegular,
        size: 8.6,
        color: ink,
      });
    });

    drawRight(unitExcl !== null ? formatPdfAmount(unitExcl) : "-", colUnitExclRightX, y - 13, {
      size: 8.4,
      color: muted,
    });
    drawRight(`${itemVat}%`, colVatPctRightX, y - 13, { size: 8.4, color: muted });
    drawRight(lineExcl !== null ? formatPdfAmount(lineExcl) : "-", colLineExclRightX, y - 13, {
      size: 8.4,
      color: ink,
    });
    drawRight(
      lineIncl !== null ? formatPdfAmount(lineIncl) : formatPdfAmount(item.lineTotal),
      colLineInclRightX,
      y - 13,
      { font: fontBold, size: 8.6, color: ink }
    );

    y -= rowH;
    page.drawLine({
      start: { x: marginX, y },
      end: { x: pageW - marginX, y },
      thickness: 0.5,
      color: border,
    });
  }

  // Ensure space for Totals + Payment Box + Footer
  if (y < 235) {
    addNewPage();
  }

  y -= 14;

  // Authoritative Totals Breakdown
  const subIncl =
    typeof input.subtotalInclEur === "number"
      ? input.subtotalInclEur
      : Number(computedSubIncl.toFixed(2));
  const subExcl =
    typeof input.subtotalExclEur === "number"
      ? input.subtotalExclEur
      : computedSubExcl > 0
      ? Number(computedSubExcl.toFixed(2))
      : Number((subIncl / vatDivisor).toFixed(2));

  let shipIncl =
    typeof input.shippingInclEur === "number" ? input.shippingInclEur : null;
  if (shipIncl === null && input.shippingFormatted !== undefined) {
    const parsedShip = parseNumericEur(input.shippingFormatted);
    if (parsedShip !== null) {
      shipIncl =
        input.vatMode === "excl" || input.vatMode === "HTVA"
          ? Number((parsedShip * vatDivisor).toFixed(2))
          : Number(parsedShip.toFixed(2));
    }
  }
  shipIncl = shipIncl ?? 0;
  const shipExcl =
    typeof input.shippingExclEur === "number"
      ? input.shippingExclEur
      : Number((shipIncl / vatDivisor).toFixed(2));

  const discountIncl =
    typeof input.discountInclEur === "number" && input.discountInclEur > 0
      ? input.discountInclEur
      : 0;
  const discountExcl =
    typeof input.discountExclEur === "number" && input.discountExclEur > 0
      ? input.discountExclEur
      : Number((discountIncl / vatDivisor).toFixed(2));
  const cleanCouponCode = input.couponCode ? sanitizeAscii(input.couponCode) : "";

  const totIncl =
    typeof input.totalInclEur === "number"
      ? input.totalInclEur
      : parseNumericEur(input.totalFormatted) ?? Number((subIncl + shipIncl - discountIncl).toFixed(2));
  const totExcl =
    typeof input.totalExclEur === "number"
      ? input.totalExclEur
      : parseNumericEur(input.totalExclFormatted) ?? Number((totIncl / vatDivisor).toFixed(2));
  const vatAmt =
    typeof input.vatAmountEur === "number"
      ? input.vatAmountEur
      : parseNumericEur(input.vatFormatted) ?? Number((totIncl - totExcl).toFixed(2));

  const totalsW = 280;
  const totalsX = pageW - marginX - totalsW;

  const breakdownRows: { label: string; value: string }[] = [
    { label: c.subtotalExclLabel, value: formatPdfAmount(subExcl) },
  ];

  if (discountIncl > 0) {
    breakdownRows.push({
      label: `${c.discountLabel}${cleanCouponCode ? ` (${cleanCouponCode})` : ""} (${c.inclVatShort} -${formatPdfAmount(discountIncl)})`,
      value: `-${formatPdfAmount(discountExcl)}`,
    });
  }

  breakdownRows.push({
    label:
      shipIncl === 0
        ? `${c.shippingLabel}${cleanCouponCode && (input.couponFreeShipping || discountIncl === 0) ? ` (${cleanCouponCode})` : ""}`
        : `${c.shippingLabel} (${c.inclVatShort} ${formatPdfAmount(shipIncl)})`,
    value: shipIncl === 0 ? c.freeWord : formatPdfAmount(shipExcl),
  });

  breakdownRows.push({
    label: c.totalExclLabel,
    value: formatPdfAmount(totExcl),
  });
  breakdownRows.push({
    label: c.vatRowLabel(vatRate),
    value: formatPdfAmount(vatAmt),
  });

  breakdownRows.forEach((row) => {
    drawText(row.label, totalsX, y, { size: 8.8, color: muted });
    drawRight(row.value, pageW - marginX - 6, y, { font: fontBold, size: 8.8, color: ink });
    y -= 13.5;
  });

  page.drawLine({
    start: { x: totalsX, y: y + 5 },
    end: { x: pageW - marginX, y: y + 5 },
    thickness: 1,
    color: burgundy,
  });

  drawText(c.totalEurLabel, totalsX, y - 8, { font: fontBold, size: 10.5, color: burgundy });
  drawRight(formatPdfAmount(totIncl), pageW - marginX - 6, y - 8, {
    font: fontBold,
    size: 11,
    color: burgundy,
  });

  y -= 30;

  // Payment Instructions Box
  const instrLines: string[] = isPaid
    ? wrapText(
        c.paidOnlineInstr(input.mollieMethod || "", input.molliePaymentId || ""),
        fontRegular,
        8.6,
        contentW - 20
      )
    : input.paymentMethod === "pickup_pay"
    ? wrapText(c.pickupPayInstr, fontRegular, 8.6, contentW - 20)
    : iban
    ? [
        `${c.sepaBeneficiaryLabel}: ${beneficiary}`,
        `${c.sepaIbanLabel}: ${iban}${bic ? `  |  ${c.sepaBicLabel}: ${bic}` : ""}`,
        `${c.sepaRefLabel}: ${input.orderRef}  |  ${formatPdfAmount(totIncl)}`,
      ]
    : wrapText(c.sepaIbanOmitted, fontRegular, 8.6, contentW - 20);

  const instrH = 24 + instrLines.length * 12.5 + 6;
  if (y - instrH < 56) {
    addNewPage();
  }

  page.drawRectangle({
    x: marginX,
    y: y - instrH,
    width: contentW,
    height: instrH,
    color: cream,
    borderColor: isPaid ? paidGreen : gold,
    borderWidth: 1,
  });
  drawText(c.paymentInstrTitle, marginX + 10, y - 15, {
    font: fontBold,
    size: 8.2,
    color: isPaid ? paidGreen : burgundy,
  });
  instrLines.forEach((line, idx) => {
    drawText(line, marginX + 10, y - 29 - idx * 12.5, {
      font: idx === 1 && !isPaid && input.paymentMethod === "sepa" ? fontBold : fontRegular,
      size: 8.6,
      color: ink,
    });
  });

  drawFooterOnPage(page);
  return doc.save();
}

// ---------------------------------------------------------------------------
// Shared 4-Language HTML Email Builders (used by wevino-order & mollie webhook)
// ---------------------------------------------------------------------------

export interface SharedOrderEmailInput {
  stage: "pending_order" | "paid_mollie";
  orderRef: string;
  lang: WeVinoOrderLang;
  biz: Pick<
    WeVinoBusinessConfig,
    "brandName" | "founderName" | "city" | "contactEmail" | "phone" | "sepaIban" | "sepaBic" | "sepaBeneficiary" | "vatRatePercent"
  > &
    Partial<Pick<WeVinoBusinessConfig, "siteUrl" | "foundedYear" | "bceNumber">>;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  companyName?: string;
  vatNumber?: string;
  street?: string;
  postalCode?: string;
  city?: string;
  country?: string;
  receiveMethod: "delivery" | "pickup";
  parcelCount: number;
  paymentMethod: "sepa" | "pickup_pay" | "online";
  molliePaymentId?: string;
  mollieMethod?: string;
  vatMode: "TVAC" | "HTVA";
  isGift: boolean;
  giftMessage?: string;
  requestOwc: boolean;
  notes?: string;
  items: { name: string; quantity: number; lineTotalFormatted: string }[];
  subtotalFormatted: string;
  discountFormatted?: string;
  couponCode?: string;
  shippingFormatted: string;
  totalExclFormatted: string;
  vatFormatted: string;
  totalFormatted: string;
}

const CUSTOMER_COPY: Record<
  WeVinoOrderLang,
  {
    pendingSubjectPrefix: string;
    paidSubjectPrefix: string;
    pendingHeading: string;
    paidHeading: string;
    greeting: (name: string) => string;
    pendingIntro: string;
    paidIntro: string;
    refLabel: string;
    paidBadgeTitle: string;
    paidBadgeBody: (method: string, id: string) => string;
    nextStepTitle: string;
    nextStepSepa: string;
    nextStepPickupPay: string;
    customerTitle: string;
    companyLabel: string;
    vatLabel: string;
    billingLabel: string;
    receptionLabel: string;
    pickupText: (city: string) => string;
    deliveryPrefix: string;
    parcelSingular: string;
    parcelPlural: string;
    paymentLabel: string;
    sepaLabel: string;
    pickupPayLabel: string;
    onlinePaidLabel: (method: string) => string;
    giftOptionText: string;
    giftMessageLabel: string;
    owcOptionText: string;
    notesLabel: string;
    itemsTitle: string;
    qtyCol: string;
    wineCol: string;
    amountCol: string;
    subtotalLabel: string;
    discountLabel: string;
    shippingLabel: string;
    vatRowLabel: (pct: number) => string;
    totalExclLabel: string;
    totalLabel: string;
    sepaTransferTitle: string;
    sepaPayNowTitle: string;
    sepaPayNowLead: string;
    sepaQrCaption: string;
    sepaManualTitle: string;
    sepaBeneficiaryLabel: string;
    sepaIbanLabel: string;
    sepaBicLabel: string;
    sepaAmountLabel: string;
    sepaReferenceLabel: string;
    sepaTransferHint: string;
    ordersCtaLabel: string;
    pdfAttachedHint: string;
  }
> = {
  fr: {
    pendingSubjectPrefix: "Confirmation de votre commande WeVino",
    paidSubjectPrefix: "Paiement confirmé & Confirmation de commande — WeVino",
    pendingHeading: "Merci pour votre commande",
    paidHeading: "Paiement confirmé — Merci !",
    greeting: (name) => `Bonjour ${name},`,
    pendingIntro:
      "Votre commande chez WeVino a bien été enregistrée. Votre confirmation de commande PDF est jointe à cet e-mail.",
    paidIntro:
      "Nous avons bien reçu votre paiement en ligne. Votre commande est désormais en cours de préparation et votre confirmation de commande acquittée est jointe au format PDF (pour les clients B2B, la facture fiscale Peppol est transmise séparément via Kyte).",
    refLabel: "Référence",
    paidBadgeTitle: "Paiement confirmé (PAYÉ)",
    paidBadgeBody: (method, id) =>
      `Règlement validé via Stripe${method ? ` (${method})` : ""}${id ? ` · Réf. transaction : ${id}` : ""}. Jurgen De Weghe prépare votre commande.`,
    nextStepTitle: "Prochaine étape",
    nextStepSepa:
      "Vous pouvez régler dès maintenant via le QR code ou le virement SEPA ci-dessous, ou attendre notre confirmation de disponibilité en cave.",
    nextStepPickupPay:
      "Jurgen De Weghe vérifie la disponibilité de vos bouteilles en cave et vous contactera par e-mail ou téléphone pour convenir d'un rendez-vous de retrait à Liedekerke. Le règlement s'effectuera sur place (Bancontact / Payconiq / Espèces).",
    customerTitle: "Coordonnées & Livraison",
    companyLabel: "Société",
    vatLabel: "N° TVA",
    billingLabel: "Adresse de facturation",
    receptionLabel: "Mode de réception",
    pickupText: (city) => `Retrait gratuit au chai — ${city} (sur rendez-vous)`,
    deliveryPrefix: "Livraison DPD",
    parcelSingular: "colis",
    parcelPlural: "colis",
    paymentLabel: "Paiement",
    sepaLabel: "Virement bancaire SEPA anticipé",
    pickupPayLabel: "Paiement sur place au retrait à Liedekerke (Bancontact / Payconiq / Espèces)",
    onlinePaidLabel: (method) => `Paiement en ligne confirmé (Stripe${method ? ` · ${method}` : ""})`,
    giftOptionText: "Commande cadeau (prix masqués sur bon de livraison / colis)",
    giftMessageLabel: "Mot cadeau",
    owcOptionText: "Emballage en caisse bois d'origine (OWC) demandé si disponible pour 6/12 fl.",
    notesLabel: "Remarque / créneau",
    itemsTitle: "Détail des bouteilles",
    qtyCol: "Qté",
    wineCol: "Cuvée",
    amountCol: "Montant",
    subtotalLabel: "Sous-total",
    discountLabel: "Remise",
    shippingLabel: "Livraison",
    vatRowLabel: (pct) => `TVA (${pct}%)`,
    totalExclLabel: "Total HTVA",
    totalLabel: "Total TVAC",
    sepaTransferTitle: "Coordonnées pour le virement SEPA",
    sepaPayNowTitle: "Régler votre commande par virement SEPA",
    sepaPayNowLead:
      "Vous pouvez payer dès maintenant via le QR code SEPA (depuis un ordinateur) ou en copiant les champs ci-dessous, ou attendre notre confirmation de stock.",
    sepaQrCaption: "Scanner avec votre app bancaire (KBC, Belfius, ING, BNP, Revolut…)",
    sepaManualTitle: "Virement bancaire (champs prêts à copier)",
    sepaBeneficiaryLabel: "Bénéficiaire",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Montant",
    sepaReferenceLabel: "Communication",
    sepaTransferHint:
      "Indiquez la communication ci-dessus pour un rapprochement automatique et une expédition plus rapide.",
    ordersCtaLabel: "Suivre ma commande & Copier en 1 clic →",
    pdfAttachedHint:
      "Votre confirmation de commande est jointe en PDF (pour les clients B2B, la facture fiscale officielle est émise séparément via Kyte / Peppol).",
  },
  nl: {
    pendingSubjectPrefix: "Bevestiging van uw WeVino-bestelling",
    paidSubjectPrefix: "Betaling bevestigd & Bestelbon — WeVino",
    pendingHeading: "Bedankt voor uw bestelling",
    paidHeading: "Betaling bevestigd — Bedankt!",
    greeting: (name) => `Beste ${name},`,
    pendingIntro:
      "Uw bestelling bij WeVino is goed geregistreerd. Uw bestelbon vindt u als PDF in bijlage.",
    paidIntro:
      "Wij hebben uw online betaling goed ontvangen. Uw bestelling wordt nu klaargemaakt en uw betaalde bestelbon vindt u als PDF in bijlage (voor B2B-klanten wordt de officiële Peppol-factuur apart verzonden via Kyte).",
    refLabel: "Referentie",
    paidBadgeTitle: "Betaling bevestigd (BETAALD)",
    paidBadgeBody: (method, id) =>
      `Betaling ontvangen via Stripe${method ? ` (${method})` : ""}${id ? ` · Transactie-ID: ${id}` : ""}. Jurgen De Weghe maakt uw bestelling klaar.`,
    nextStepTitle: "Volgende stap",
    nextStepSepa:
      "U kunt meteen betalen via de QR-code of de onderstaande SEPA-gegevens, of wachten op onze voorraadbevestiging uit de kelder.",
    nextStepPickupPay:
      "Jurgen De Weghe controleert de voorraad in onze kelder en neemt contact met u op om een afhaalmoment in Liedekerke af te spreken. Betaling gebeurt ter plaatse (Bancontact / Payconiq / Contant).",
    customerTitle: "Gegevens & Levering",
    companyLabel: "Bedrijf",
    vatLabel: "Btw-nummer",
    billingLabel: "Facturatieadres",
    receptionLabel: "Levering / Afhaling",
    pickupText: (city) => `Gratis afhaling — ${city} (op afspraak)`,
    deliveryPrefix: "DPD-levering",
    parcelSingular: "pakket",
    parcelPlural: "pakketten",
    paymentLabel: "Betaling",
    sepaLabel: "Voorafgaande SEPA-overschrijving",
    pickupPayLabel: "Betaling ter plaatse bij afhaling in Liedekerke (Bancontact / Payconiq / Contant)",
    onlinePaidLabel: (method) => `Online betaling bevestigd (Stripe${method ? ` · ${method}` : ""})`,
    giftOptionText: "Cadeaubestelling (prijzen verborgen op pakbon / pakket)",
    giftMessageLabel: "Cadeauboodschap",
    owcOptionText: "Verpakking in originele houten kist (OWC) gevraagd indien beschikbaar voor 6/12 fl.",
    notesLabel: "Opmerking / afhaalmoment",
    itemsTitle: "Geselecteerde wijnen",
    qtyCol: "Aantal",
    wineCol: "Wijn",
    amountCol: "Bedrag",
    subtotalLabel: "Subtotaal",
    discountLabel: "Korting",
    shippingLabel: "Verzending",
    vatRowLabel: (pct) => `Btw (${pct}%)`,
    totalExclLabel: "Totaal excl. btw",
    totalLabel: "Totaal incl. btw",
    sepaTransferTitle: "Gegevens voor SEPA-overschrijving",
    sepaPayNowTitle: "Uw bestelling betalen via SEPA",
    sepaPayNowLead:
      "U kunt nu betalen door de QR-code te scannen of de gegevens hieronder te kopiëren, of wachten op onze voorraadbevestiging.",
    sepaQrCaption: "Scan met uw bankapp (KBC, Belfius, ING, BNP, Revolut…)",
    sepaManualTitle: "Overschrijving (klaar om te kopiëren)",
    sepaBeneficiaryLabel: "Begunstigde",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Bedrag",
    sepaReferenceLabel: "Mededeling",
    sepaTransferHint:
      "Vermeld bovenstaande mededeling voor een snelle en automatische verwerking.",
    ordersCtaLabel: "Bestelling volgen & kopiëren in 1 klik →",
    pdfAttachedHint:
      "Uw bestelbon vindt u als PDF in bijlage (voor B2B-klanten wordt de officiële factuur apart via Kyte / Peppol bezorgd).",
  },
  en: {
    pendingSubjectPrefix: "Confirmation of your WeVino order",
    paidSubjectPrefix: "Payment Confirmed & Order Confirmation — WeVino",
    pendingHeading: "Thank you for your order",
    paidHeading: "Payment confirmed — Thank you!",
    greeting: (name) => `Hello ${name},`,
    pendingIntro:
      "Your order with WeVino has been recorded. Your order confirmation PDF is attached to this email.",
    paidIntro:
      "We have received your online payment. Your order is now being prepared and your paid order confirmation is attached as a PDF (for B2B clients, the official Peppol tax invoice is issued separately via Kyte).",
    refLabel: "Reference",
    paidBadgeTitle: "Payment confirmed (PAID)",
    paidBadgeBody: (method, id) =>
      `Payment settled via Stripe${method ? ` (${method})` : ""}${id ? ` · Transaction ID: ${id}` : ""}. Jurgen De Weghe is preparing your bottles.`,
    nextStepTitle: "Next step",
    nextStepSepa:
      "You can pay right away using the SEPA QR code or bank details below, or wait for our cellar stock confirmation email.",
    nextStepPickupPay:
      "Jurgen De Weghe will verify bottle availability in the cellar and contact you by email or phone to arrange a pickup appointment in Liedekerke. Payment is made on-site upon pickup (Bancontact / Payconiq / Cash).",
    customerTitle: "Contact & Delivery Details",
    companyLabel: "Company",
    vatLabel: "VAT number",
    billingLabel: "Billing address",
    receptionLabel: "Delivery / Pickup",
    pickupText: (city) => `Free cellar pickup — ${city} (by appointment)`,
    deliveryPrefix: "DPD delivery",
    parcelSingular: "parcel",
    parcelPlural: "parcels",
    paymentLabel: "Payment",
    sepaLabel: "Advance SEPA bank transfer",
    pickupPayLabel: "On-site payment on pickup in Liedekerke (Bancontact / Payconiq / Cash)",
    onlinePaidLabel: (method) => `Online payment confirmed (Stripe${method ? ` · ${method}` : ""})`,
    giftOptionText: "Gift order (prices hidden on packing slip / parcel)",
    giftMessageLabel: "Gift message",
    owcOptionText: "Original wooden case (OWC) packaging requested if available for 6/12 btl.",
    notesLabel: "Notes / pickup slot",
    itemsTitle: "Selected wines",
    qtyCol: "Qty",
    wineCol: "Wine",
    amountCol: "Amount",
    subtotalLabel: "Subtotal",
    discountLabel: "Discount",
    shippingLabel: "Shipping",
    vatRowLabel: (pct) => `VAT (${pct}%)`,
    totalExclLabel: "Total excl. VAT",
    totalLabel: "Total incl. VAT",
    sepaTransferTitle: "SEPA bank transfer details",
    sepaPayNowTitle: "Pay your order via SEPA transfer",
    sepaPayNowLead:
      "You can pay right now by scanning the QR code or copying the transfer fields below, or wait for our stock confirmation.",
    sepaQrCaption: "Scan with your banking app (KBC, Belfius, ING, BNP, Revolut…)",
    sepaManualTitle: "Bank transfer (tap-ready fields)",
    sepaBeneficiaryLabel: "Beneficiary",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Amount",
    sepaReferenceLabel: "Reference",
    sepaTransferHint:
      "Please include the reference above so we can match and dispatch your order promptly.",
    ordersCtaLabel: "Track order & 1-click copy →",
    pdfAttachedHint:
      "Your order confirmation is attached as a PDF (for B2B orders, the official fiscal invoice is issued separately via Kyte / Peppol).",
  },
  de: {
    pendingSubjectPrefix: "Bestätigung Ihrer WeVino-Bestellung",
    paidSubjectPrefix: "Zahlung bestätigt & Bestellbestätigung — WeVino",
    pendingHeading: "Vielen Dank für Ihre Bestellung",
    paidHeading: "Zahlung bestätigt — Vielen Dank!",
    greeting: (name) => `Guten Tag ${name},`,
    pendingIntro:
      "Ihre Bestellung bei WeVino wurde erfasst. Ihre Bestellbestätigung liegt als PDF im Anhang.",
    paidIntro:
      "Wir haben Ihre Online-Zahlung erhalten. Ihre Bestellung wird nun vorbereitet und Ihre bezahlte Bestellbestätigung liegt als PDF bei (für B2B-Kunden wird die offizielle Peppol-Rechnung separat über Kyte erstellt).",
    refLabel: "Referenz",
    paidBadgeTitle: "Zahlung bestätigt (BEZAHLT)",
    paidBadgeBody: (method, id) =>
      `Zahlung erfolgreich über Stripe${method ? ` (${method})` : ""}${id ? ` · Transaktions-ID: ${id}` : ""}. Jurgen De Weghe bereitet Ihre Bestellung vor.`,
    nextStepTitle: "Nächster Schritt",
    nextStepSepa:
      "Sie können sofort per SEPA-QR-Code oder Überweisungsdaten bezahlen oder auf unsere Bestandsbestätigung aus dem Weinkeller warten.",
    nextStepPickupPay:
      "Jurgen De Weghe prüft die Verfügbarkeit Ihrer Flaschen im Weinkeller und kontaktiert Sie per E-Mail oder Telefon, um einen Abholtermin in Liedekerke zu vereinbaren. Die Zahlung erfolgt vor Ort (Bancontact / Payconiq / Bar).",
    customerTitle: "Kontakt- & Lieferdaten",
    companyLabel: "Firma",
    vatLabel: "USt-IdNr.",
    billingLabel: "Rechnungsadresse",
    receptionLabel: "Lieferung / Abholung",
    pickupText: (city) => `Kostenlose Abholung im Weinkeller — ${city} (nach Termin)`,
    deliveryPrefix: "DPD-Lieferung",
    parcelSingular: "Paket",
    parcelPlural: "Pakete",
    paymentLabel: "Zahlung",
    sepaLabel: "SEPA-Vorabüberweisung",
    pickupPayLabel: "Zahlung vor Ort bei Abholung in Liedekerke (Bancontact / Payconiq / Bar)",
    onlinePaidLabel: (method) => `Online-Zahlung bestätigt (Stripe${method ? ` · ${method}` : ""})`,
    giftOptionText: "Geschenkbestellung (Preise auf Lieferschein / Paket ausgeblendet)",
    giftMessageLabel: "Geschenknachricht",
    owcOptionText: "Original-Holzkiste (OWC) angefragt, falls für 6/12 Fl. verfügbar",
    notesLabel: "Hinweis / Abholtermin",
    itemsTitle: "Ausgewählte Weine",
    qtyCol: "Menge",
    wineCol: "Wein",
    amountCol: "Betrag",
    subtotalLabel: "Zwischensumme",
    discountLabel: "Rabatt",
    shippingLabel: "Versand",
    vatRowLabel: (pct) => `MwSt. (${pct}%)`,
    totalExclLabel: "Gesamt exkl. MwSt.",
    totalLabel: "Gesamt inkl. MwSt.",
    sepaTransferTitle: "Bankdaten für die SEPA-Überweisung",
    sepaPayNowTitle: "Bestellung per SEPA-Überweisung bezahlen",
    sepaPayNowLead:
      "Sie können sofort über den QR-Code oder die folgenden Überweisungsfelder bezahlen oder unsere Bestandsbestätigung abwarten.",
    sepaQrCaption: "Mit Ihrer Banking-App scannen (KBC, Belfius, ING, BNP, Revolut…)",
    sepaManualTitle: "Überweisungsdaten (einfach zu kopieren)",
    sepaBeneficiaryLabel: "Begünstigter",
    sepaIbanLabel: "IBAN",
    sepaBicLabel: "BIC",
    sepaAmountLabel: "Betrag",
    sepaReferenceLabel: "Verwendungszweck",
    sepaTransferHint:
      "Bitte geben Sie den oben genannten Verwendungszweck für eine schnelle Zuordnung an.",
    ordersCtaLabel: "Bestellung verfolgen & 1-Klick-Kopie →",
    pdfAttachedHint:
      "Ihre Bestellbestätigung liegt als PDF bei (für B2B-Kunden erfolgt die offizielle Rechnung separat über Kyte / Peppol).",
  },
};

function formatIbanGroups(iban: string): string {
  return String(iban || "")
    .replace(/\s+/g, "")
    .toUpperCase()
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function wrapLightEmailDocument(lang: string, title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      color-scheme: light only;
      supported-color-schemes: light only;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background-color: #FAF8F5 !important;
      color: #190D10 !important;
      -webkit-text-size-adjust: 100%;
    }
    @media (prefers-color-scheme: dark) {
      html, body, .wv-canvas {
        background-color: #FAF8F5 !important;
        color: #190D10 !important;
      }
      .wv-card {
        background-color: #FFFFFF !important;
        color: #190D10 !important;
      }
      .wv-soft {
        background-color: #FAF8F5 !important;
        color: #190D10 !important;
      }
    }
  </style>
</head>
<body class="wv-canvas" style="margin:0;padding:0;background-color:#FAF8F5;color:#190D10;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#FAF8F5;">
    <tr>
      <td align="center" style="padding:20px 12px 32px;">
        ${bodyHtml}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderItemRowsHtml(items: SharedOrderEmailInput["items"]): string {
  return items
    .map(
      (l) => `
        <tr>
          <td style="padding:11px 8px;border-bottom:1px solid #EFE8DA;width:44px;color:#541320;font-weight:700;vertical-align:top;">${l.quantity}x</td>
          <td style="padding:11px 8px;border-bottom:1px solid #EFE8DA;color:#190D10;font-weight:600;vertical-align:top;">${escapeHtml(l.name)}</td>
          <td style="padding:11px 8px;border-bottom:1px solid #EFE8DA;text-align:right;white-space:nowrap;color:#190D10;font-weight:600;font-variant-numeric:tabular-nums;vertical-align:top;">${escapeHtml(l.lineTotalFormatted)}</td>
        </tr>`
    )
    .join("");
}

export function buildWeVinoCustomerOrderEmail(input: SharedOrderEmailInput): {
  subject: string;
  html: string;
} {
  const lang = resolveOrderLang(input.lang);
  const c = CUSTOMER_COPY[lang];
  const isPaid = input.stage === "paid_mollie";

  const firstName = escapeHtml(input.firstName);
  const lastName = escapeHtml(input.lastName);
  const fullName = `${firstName} ${lastName}`.trim();
  const companyName = escapeHtml(input.companyName || "");
  const vatNumber = escapeHtml(input.vatNumber || "");
  const safeEmail = escapeHtml(input.email);
  const phone = escapeHtml(input.phone || "");
  const street = escapeHtml(input.street || "");
  const postalCode = escapeHtml(input.postalCode || "");
  const city = escapeHtml(input.city || "");
  const localizedCountry = escapeHtml(getLocalizedCountry(input.country, lang));
  const giftMessage = escapeHtml(input.giftMessage || "");
  const notes = escapeHtml(input.notes || "");
  const orderRef = escapeHtml(input.orderRef);
  const vatRate = Number.isFinite(input.biz.vatRatePercent) ? input.biz.vatRatePercent : 21;
  const siteUrl = (input.biz.siteUrl || "https://www.wevino.be").replace(/\/+$/, "");
  const ordersUrl = `${siteUrl}/${lang}/orders`;

  const parcelWord = input.parcelCount > 1 ? c.parcelPlural : c.parcelSingular;
  const billingAddressLine = [street, `${postalCode} ${city}`.trim(), localizedCountry]
    .filter(Boolean)
    .join(", ");

  const customerReception =
    input.receiveMethod === "pickup"
      ? c.pickupText(escapeHtml(input.biz.city))
      : `${c.deliveryPrefix} ${localizedCountry} (${input.parcelCount} ${parcelWord}) — ${street}, ${postalCode} ${city}`;

  const customerPayment = isPaid
    ? c.onlinePaidLabel(escapeHtml(input.mollieMethod || ""))
    : input.paymentMethod === "pickup_pay"
    ? c.pickupPayLabel
    : c.sepaLabel;

  const sepaConfigured = Boolean(input.biz.sepaIban && input.biz.sepaBeneficiary);
  const sepaQrUrl = `${siteUrl}/api/sepa-qr?ref=${encodeURIComponent(input.orderRef)}&t=${signSepaQrOrderRef(input.orderRef)}`;
  const ibanDisplay = escapeHtml(formatIbanGroups(input.biz.sepaIban || ""));

  const paymentOrStatusHtml = isPaid
    ? `<div class="wv-soft" style="background-color:#F2F8F5;border:1px solid #B7DEC9;border-radius:14px;padding:16px 18px;margin:20px 0;">
        <div style="font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#176B4A;margin-bottom:4px;">✓ ${c.paidBadgeTitle}</div>
        <div style="font-size:14px;line-height:1.55;color:#190D10;">${c.paidBadgeBody(
          escapeHtml(input.mollieMethod || ""),
          escapeHtml(input.molliePaymentId || "")
        )}</div>
      </div>`
    : input.paymentMethod === "sepa" && sepaConfigured
    ? `<div class="wv-soft" style="background-color:#FAF8F5;border:1px solid #DFD3BC;border-radius:16px;padding:18px;margin:20px 0;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#9C7C38;margin-bottom:4px;">${c.sepaLabel}</div>
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:600;color:#541320;line-height:1.25;margin-bottom:6px;">${c.sepaPayNowTitle}</div>
        <div style="font-size:13.5px;line-height:1.55;color:#4B3E41;margin-bottom:16px;">${c.sepaPayNowLead}</div>

        <div class="wv-card" style="background-color:#FFFFFF;border:1px solid #E5DEC9;border-radius:12px;padding:16px;text-align:center;margin-bottom:14px;">
          <img src="${escapeHtml(sepaQrUrl)}" width="164" height="164" alt="QR SEPA ${orderRef}" style="display:block;margin:0 auto 8px;width:164px;height:164px;border-radius:8px;border:1px solid #F0EAE0;" />
          <div style="font-size:12px;color:#6E5F62;line-height:1.4;">${c.sepaQrCaption}</div>
        </div>

        <div class="wv-card" style="background-color:#FFFFFF;border:1px solid #E5DEC9;border-radius:12px;padding:4px 14px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#9C7C38;padding:10px 0 6px;border-bottom:1px solid #F0EAE0;">${c.sepaManualTitle}</div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;font-size:13.5px;">
            ${
              input.totalFormatted
                ? `<tr>
                    <td style="padding:9px 0;border-bottom:1px solid #F3EDE2;color:#6E5F62;">${c.sepaAmountLabel}</td>
                    <td style="padding:9px 0;border-bottom:1px solid #F3EDE2;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:15px;font-weight:700;color:#541320;">${escapeHtml(input.totalFormatted)}</td>
                  </tr>`
                : ""
            }
            <tr>
              <td style="padding:9px 0;border-bottom:1px solid #F3EDE2;color:#6E5F62;">${c.sepaReferenceLabel}</td>
              <td style="padding:9px 0;border-bottom:1px solid #F3EDE2;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:700;color:#541320;">${orderRef}</td>
            </tr>
            <tr>
              <td style="padding:9px 0;border-bottom:1px solid #F3EDE2;color:#6E5F62;">${c.sepaIbanLabel}</td>
              <td style="padding:9px 0;border-bottom:1px solid #F3EDE2;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:700;color:#190D10;letter-spacing:0.03em;">${ibanDisplay}</td>
            </tr>
            <tr>
              <td style="padding:9px 0;${input.biz.sepaBic ? "border-bottom:1px solid #F3EDE2;" : ""}color:#6E5F62;">${c.sepaBeneficiaryLabel}</td>
              <td style="padding:9px 0;${input.biz.sepaBic ? "border-bottom:1px solid #F3EDE2;" : ""}text-align:right;font-weight:600;color:#190D10;">${escapeHtml(input.biz.sepaBeneficiary)}</td>
            </tr>
            ${
              input.biz.sepaBic
                ? `<tr>
                    <td style="padding:9px 0;color:#6E5F62;">${c.sepaBicLabel}</td>
                    <td style="padding:9px 0;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:600;color:#190D10;">${escapeHtml(input.biz.sepaBic)}</td>
                  </tr>`
                : ""
            }
          </table>
        </div>

        <div style="margin-top:10px;font-size:12px;line-height:1.5;color:#6E5F62;">${c.sepaTransferHint}</div>
      </div>`
    : `<div class="wv-soft" style="background-color:#FAF8F5;border:1px solid #E5DEC9;border-radius:14px;padding:16px 18px;margin:20px 0;">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#9C7C38;margin-bottom:4px;">${c.nextStepTitle}</div>
        <div style="font-size:14px;line-height:1.55;color:#2D2225;">${
          input.paymentMethod === "pickup_pay" ? c.nextStepPickupPay : c.nextStepSepa
        }</div>
      </div>`;

  const rowsHtml = renderItemRowsHtml(input.items);
  const subject = `${isPaid ? c.paidSubjectPrefix : c.pendingSubjectPrefix} ${input.orderRef}`;

  const cardBody = `
    <div class="wv-card" style="max-width:600px;width:100%;margin:0 auto;background-color:#FFFFFF;border:1px solid #E5DEC9;border-radius:18px;overflow:hidden;text-align:left;">
      <div style="height:4px;background-color:#541320;line-height:4px;font-size:4px;">&nbsp;</div>

      <div class="wv-card" style="background-color:#FFFFFF;padding:24px 24px 18px;text-align:center;border-bottom:1px solid #EFE8DA;">
        <div style="font-size:10px;letter-spacing:0.24em;text-transform:uppercase;color:#9C7C38;font-weight:700;">${escapeHtml(input.biz.brandName)} · ${escapeHtml(input.biz.city)} · EST. ${escapeHtml(input.biz.foundedYear || "2007")}</div>
        <div style="margin:8px 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:24px;letter-spacing:0.22em;font-weight:600;color:#190D10;">${escapeHtml(input.biz.brandName)}</div>
        <h1 style="margin:0 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;font-weight:600;color:#190D10;">${isPaid ? c.paidHeading : c.pendingHeading}</h1>
        <span style="display:inline-block;background-color:#FAF8F5;border:1px solid #E5DEC9;border-radius:999px;padding:4px 12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;font-weight:600;color:#541320;">${c.refLabel}: ${orderRef}</span>
      </div>

      <div class="wv-card" style="padding:22px 24px 24px;background-color:#FFFFFF;color:#190D10;line-height:1.6;">
        <p style="margin:0 0 8px;font-size:15px;color:#190D10;">${c.greeting(firstName || fullName)}</p>
        <p style="margin:0;font-size:14.5px;color:#4B3E41;">${isPaid ? c.paidIntro : c.pendingIntro}</p>

        ${paymentOrStatusHtml}

        <div style="text-align:center;margin:18px 0 22px;">
          <a href="${escapeHtml(ordersUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#FAF8F5;border:1.5px solid #541320;border-radius:12px;padding:12px 22px;font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#541320;text-decoration:none;">
            ${c.ordersCtaLabel}
          </a>
        </div>

        <h3 style="margin:20px 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:17px;font-weight:600;color:#190D10;">${c.itemsTitle}</h3>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr style="background-color:#FAF8F5;color:#78686B;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">
              <th style="padding:9px 8px;border-bottom:1px solid #E5DEC9;">${c.qtyCol}</th>
              <th style="padding:9px 8px;border-bottom:1px solid #E5DEC9;">${c.wineCol}</th>
              <th style="padding:9px 8px;border-bottom:1px solid #E5DEC9;text-align:right;">${c.amountCol} (${input.vatMode})</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin-top:12px;font-size:13.5px;color:#4B3E41;">
          <tbody>
            ${input.subtotalFormatted ? `<tr><td style="padding:5px 0;">${c.subtotalLabel} (${input.vatMode})</td><td style="padding:5px 0;text-align:right;font-weight:600;color:#190D10;">${escapeHtml(input.subtotalFormatted)}</td></tr>` : ""}
            ${input.discountFormatted ? `<tr><td style="padding:4px 0;color:#176B4A;">${c.discountLabel}${input.couponCode ? ` (${escapeHtml(input.couponCode)})` : ""}</td><td style="padding:4px 0;text-align:right;font-weight:700;color:#176B4A;">${escapeHtml(input.discountFormatted)}</td></tr>` : ""}
            <tr><td style="padding:4px 0;">${c.shippingLabel}</td><td style="padding:4px 0;text-align:right;font-weight:600;color:#190D10;">${escapeHtml(input.shippingFormatted || "-")}</td></tr>
            ${input.totalExclFormatted ? `<tr><td style="padding:4px 0;">${c.totalExclLabel}</td><td style="padding:4px 0;text-align:right;font-weight:600;color:#190D10;">${escapeHtml(input.totalExclFormatted)}</td></tr>` : ""}
            ${input.vatFormatted ? `<tr><td style="padding:4px 0;">${c.vatRowLabel(vatRate)}</td><td style="padding:4px 0;text-align:right;font-weight:600;color:#190D10;">${escapeHtml(input.vatFormatted)}</td></tr>` : ""}
            <tr>
              <td style="padding:12px 0 0;border-top:1px solid #E5DEC9;font-family:Georgia,'Times New Roman',serif;font-size:17px;color:#541320;font-weight:700;">${c.totalLabel}</td>
              <td style="padding:12px 0 0;border-top:1px solid #E5DEC9;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:17px;color:#541320;font-weight:700;">${escapeHtml(input.totalFormatted)}</td>
            </tr>
          </tbody>
        </table>

        <div class="wv-soft" style="background-color:#FAF8F5;border:1px solid #EFE8DA;border-radius:14px;padding:14px 16px;margin-top:20px;font-size:13.5px;color:#4B3E41;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#9C7C38;margin-bottom:8px;">${c.customerTitle}</div>
          <div style="color:#190D10;font-weight:600;">${fullName}</div>
          ${companyName ? `<div><strong>${c.companyLabel}:</strong> ${companyName}</div>` : ""}
          ${vatNumber ? `<div><strong>${c.vatLabel}:</strong> ${vatNumber}</div>` : ""}
          ${billingAddressLine ? `<div><strong>${c.billingLabel}:</strong> ${billingAddressLine}</div>` : ""}
          <div>${safeEmail}${phone ? ` · ${phone}` : ""}</div>
          <div style="margin-top:8px;padding-top:8px;border-top:1px solid #E5DEC9;">
            <strong style="color:#190D10;">${c.receptionLabel}:</strong><br/>${customerReception}
          </div>
          <div style="margin-top:8px;">
            <strong style="color:#190D10;">${c.paymentLabel}:</strong><br/>${customerPayment}
          </div>
          ${input.isGift ? `<div style="margin-top:8px;color:#541320;font-weight:600;">${c.giftOptionText}</div>` : ""}
          ${giftMessage ? `<div style="margin-top:4px;"><strong>${c.giftMessageLabel}:</strong> ${giftMessage.replace(/\n/g, "<br/>")}</div>` : ""}
          ${input.requestOwc ? `<div style="margin-top:6px;color:#541320;font-weight:600;">${c.owcOptionText}</div>` : ""}
          ${notes ? `<div style="margin-top:8px;"><strong>${c.notesLabel}:</strong><br/>${notes.replace(/\n/g, "<br/>")}</div>` : ""}
        </div>

        <p style="margin:16px 0 0;font-size:12px;color:#78686B;text-align:center;">${c.pdfAttachedHint}</p>
      </div>

      <div class="wv-soft" style="background-color:#FAF8F5;border-top:1px solid #EFE8DA;padding:14px 20px;font-size:12px;color:#6E5F62;text-align:center;line-height:1.5;">
        <div style="font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#190D10;">${escapeHtml(input.biz.brandName)} · ${escapeHtml(input.biz.founderName)}</div>
        <div>${escapeHtml(`${input.biz.city} · ${input.biz.contactEmail} · ${input.biz.phone}`)}</div>
        ${input.biz.bceNumber ? `<div style="font-size:11px;color:#8D7E80;">TVA / BCE : ${escapeHtml(input.biz.bceNumber)}</div>` : ""}
      </div>
    </div>`;

  return {
    subject,
    html: wrapLightEmailDocument(lang, subject, cardBody),
  };
}

export function buildWeVinoMerchantOrderEmail(input: SharedOrderEmailInput): {
  subject: string;
  html: string;
} {
  const isPaid = input.stage === "paid_mollie";
  const firstName = escapeHtml(input.firstName);
  const lastName = escapeHtml(input.lastName);
  const fullName = `${firstName} ${lastName}`.trim();
  const companyName = escapeHtml(input.companyName || "");
  const vatNumber = escapeHtml(input.vatNumber || "");
  const safeEmail = escapeHtml(input.email);
  const phone = escapeHtml(input.phone || "");
  const street = escapeHtml(input.street || "");
  const postalCode = escapeHtml(input.postalCode || "");
  const city = escapeHtml(input.city || "");
  const country = escapeHtml(input.country || "BE");
  const safeBizCity = escapeHtml(input.biz.city);
  const giftMessage = escapeHtml(input.giftMessage || "");
  const notes = escapeHtml(input.notes || "");
  const orderRef = escapeHtml(input.orderRef);
  const vatRate = Number.isFinite(input.biz.vatRatePercent) ? input.biz.vatRatePercent : 21;

  const billingLine = [street, `${postalCode} ${city}`.trim(), country].filter(Boolean).join(", ");
  const receptionTextFr =
    input.receiveMethod === "pickup"
      ? `Retrait ${safeBizCity} (Gratuit · sur rendez-vous)`
      : `DPD ${country} (${input.parcelCount} colis) — ${street}, ${postalCode} ${city}`;

  const paymentTextFr = isPaid
    ? `Paiement en ligne Stripe PAYÉ (${escapeHtml(input.mollieMethod || "online")} · ${escapeHtml(input.molliePaymentId || "-")})`
    : input.paymentMethod === "pickup_pay"
    ? `Paiement sur place lors du retrait à ${safeBizCity} (Bancontact / Payconiq / Espèces)`
    : "Virement bancaire SEPA anticipé (QR / IBAN transmis au client)";

  const rowsHtml = renderItemRowsHtml(input.items);

  const clientLabel = companyName ? `${companyName} (${fullName})` : fullName;
  const subject = isPaid
    ? `Paiement confirmé Stripe ${input.orderRef} — ${clientLabel}`
    : `Nouvelle commande ${input.orderRef} — ${clientLabel}`;

  const body = `
    <div class="wv-card" style="max-width:600px;width:100%;margin:0 auto;color:#190D10;line-height:1.6;background-color:#FFFFFF;border:1px solid #E5DEC9;border-radius:16px;padding:24px;text-align:left;">
      <h2 style="color:${isPaid ? "#176B4A" : "#541320"};margin-top:0;font-family:Georgia,'Times New Roman',serif;">
        ${isPaid ? `Paiement en ligne confirmé (${orderRef})` : `Nouvelle commande ${orderRef}`}
      </h2>
      <p style="margin:0 0 12px;font-size:14px;">
        <strong>Client :</strong> ${fullName} (${escapeHtml(input.lang.toUpperCase())})<br/>
        ${companyName ? `<strong>Société :</strong> ${companyName}<br/>` : ""}
        ${vatNumber ? `<strong>N° TVA / BTW :</strong> ${vatNumber}<br/>` : ""}
        ${billingLine ? `<strong>Adresse de facturation :</strong> ${billingLine}<br/>` : ""}
        <strong>E-mail :</strong> ${safeEmail}<br/>
        <strong>Téléphone :</strong> ${phone || "-"}<br/>
        <strong>Réception :</strong> ${receptionTextFr}<br/>
        <strong>Paiement :</strong> ${paymentTextFr}
      </p>
      ${
        input.isGift || input.requestOwc
          ? `<div class="wv-soft" style="background-color:#FAF8F5;border:1px solid #DFD3BC;padding:12px 14px;margin:12px 0;border-radius:8px;font-size:14px;">
              ${input.isGift ? `<div><strong>Commande cadeau :</strong> Ne pas joindre les prix dans le colis</div>` : ""}
              ${giftMessage ? `<div style="margin-top:4px;"><strong>Mot cadeau :</strong> ${giftMessage.replace(/\n/g, "<br/>")}</div>` : ""}
              ${input.requestOwc ? `<div style="margin-top:4px;"><strong>Option OWC :</strong> Emballage en caisse bois d'origine demandé si disponible (6/12 fl.)</div>` : ""}
            </div>`
          : ""
      }
      ${
        notes
          ? `<div class="wv-soft" style="background-color:#FAF8F5;border-left:3px solid #9C7C38;padding:10px 14px;margin:12px 0;border-radius:6px;">
              <strong>Remarque client :</strong><br/>${notes.replace(/\n/g, "<br/>")}
            </div>`
          : ""
      }
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="wv-soft" style="background-color:#FAF8F5;padding:14px 16px;border-radius:10px;font-size:14px;">
        ${input.subtotalFormatted ? `<div><strong>Sous-total (${input.vatMode}) :</strong> ${escapeHtml(input.subtotalFormatted)}</div>` : ""}
        ${input.discountFormatted ? `<div style="color:#176B4A;"><strong>Remise${input.couponCode ? ` (${escapeHtml(input.couponCode)})` : ""} (${input.vatMode}) :</strong> ${escapeHtml(input.discountFormatted)}</div>` : input.couponCode ? `<div style="color:#176B4A;"><strong>Code promo :</strong> ${escapeHtml(input.couponCode)}</div>` : ""}
        <div><strong>Livraison (${input.vatMode}) :</strong> ${escapeHtml(input.shippingFormatted || "-")}</div>
        ${input.totalExclFormatted ? `<div><strong>Total HTVA :</strong> ${escapeHtml(input.totalExclFormatted)}</div>` : ""}
        ${input.vatFormatted ? `<div><strong>TVA (${vatRate}%) :</strong> ${escapeHtml(input.vatFormatted)}</div>` : ""}
        <div style="margin-top:6px;font-size:16px;color:#541320;"><strong>Total TVAC :</strong> ${escapeHtml(input.totalFormatted)}</div>
      </div>
    </div>`;

  return {
    subject,
    html: wrapLightEmailDocument("fr", subject, body),
  };
}
