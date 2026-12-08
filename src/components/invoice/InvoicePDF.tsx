import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';

// Fallback to built-in fonts (Helvetica) to prevent 500 errors from external fetch failures
// We'll keep the font-family label but use standard ones for stability
const styles = StyleSheet.create({
  page: {
    padding: 36,
    paddingBottom: 68,
    fontSize: 8.5,
    fontFamily: 'Helvetica',
    color: '#111',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
    borderBottom: '1.5pt solid #5E1724',
    paddingBottom: 14,
  },
  logoContainer: {
    flexDirection: 'column',
    maxWidth: '52%',
  },
  logo: {
    fontSize: 20,
    fontWeight: 700,
    letterSpacing: 1.5,
    color: '#5E1724',
  },
  tagline: {
    fontSize: 7.5,
    color: '#785719',
    marginTop: 3,
    letterSpacing: 1.2,
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  invoiceInfo: {
    textAlign: 'right',
    maxWidth: '46%',
  },
  invoiceTitle: {
    fontSize: 18,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color: '#5E1724',
    marginBottom: 2,
  },
  invoiceNumber: {
    fontSize: 13,
    fontWeight: 700,
    color: '#000',
  },
  statusBadge: {
    fontSize: 8,
    fontWeight: 700,
    color: '#5E1724',
    marginTop: 3,
    textTransform: 'uppercase',
  },
  statusBadgePaid: {
    fontSize: 8,
    fontWeight: 700,
    color: '#176B4A',
    marginTop: 3,
    textTransform: 'uppercase',
  },
  dateLabel: {
    color: '#4b5563',
    marginTop: 4,
    fontSize: 8,
  },

  // Addresses
  detailsSection: {
    flexDirection: 'row',
    marginBottom: 18,
    gap: 16,
  },
  column: {
    flex: 1,
    backgroundColor: '#FAF6F0',
    padding: 10,
    borderRadius: 4,
    border: '0.5pt solid #E2D7C8',
  },
  sectionLabel: {
    fontSize: 7.5,
    textTransform: 'uppercase',
    color: '#5E1724',
    marginBottom: 5,
    letterSpacing: 0.8,
    fontWeight: 700,
  },
  entityName: {
    fontWeight: 700,
    fontSize: 9.5,
    marginBottom: 2,
    color: '#000',
  },
  infoLine: {
    color: '#374151',
    lineHeight: 1.4,
    fontSize: 8,
  },

  // Note / Gift box
  noteBox: {
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#FAF6F0',
    borderRadius: 4,
    border: '0.5pt solid #C8A253',
  },

  // Table
  table: {
    marginTop: 4,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#5E1724',
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  tableHeaderText: {
    fontSize: 7.5,
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderBottom: '0.5pt solid #e5e7eb',
  },

  // Columns (sum = 100%)
  colQty: { width: '7%', textAlign: 'left' },
  colDesc: { width: '43%', paddingRight: 6 },
  colUnitExcl: { width: '14%', textAlign: 'right' },
  colVat: { width: '8%', textAlign: 'right' },
  colLineExcl: { width: '14%', textAlign: 'right' },
  colLineIncl: { width: '14%', textAlign: 'right' },

  productThumb: {
    width: 24,
    height: 24,
    borderRadius: 3,
    objectFit: 'cover',
    marginRight: 6,
  },
  productName: {
    fontWeight: 700,
    fontSize: 8.5,
    color: '#111',
  },

  // Summary
  summarySection: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  paymentBox: {
    width: '48%',
    backgroundColor: '#FAF6F0',
    padding: 10,
    borderRadius: 4,
    border: '0.5pt solid #C8A253',
    alignSelf: 'flex-start',
  },
  summaryBox: {
    width: '48%',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3.5,
    borderBottom: '0.5pt solid #f3f4f6',
  },
  summaryLabel: {
    color: '#4b5563',
    fontSize: 8,
  },
  summaryValue: {
    fontWeight: 700,
    color: '#111',
    fontSize: 8,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    marginTop: 5,
    borderTop: '1.2pt solid #5E1724',
  },
  grandTotalLabel: {
    fontSize: 10,
    fontWeight: 700,
    color: '#5E1724',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  grandTotalValue: {
    fontSize: 13,
    fontWeight: 700,
    color: '#5E1724',
  },

  footer: {
    position: 'absolute',
    bottom: 24,
    left: 36,
    right: 36,
    borderTop: '0.5pt solid #e5e7eb',
    paddingTop: 8,
  },
  legalNotice: {
    fontSize: 6.8,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 1.45,
  },
});

const translations = {
  fr: {
    factura: 'Facture',
    proforma: 'Facture Proforma',
    data: "Date d'emission",
    furnizor: 'Vendeur / Fournisseur',
    client: 'Client / Facturation',
    contact: 'Contact',
    vatLabel: 'N° TVA / BTW',
    bceLabel: 'BCE / TVA',
    bceOmitted: 'A completer localement (sur demande)',
    billingLabel: 'Adresse facturation',
    deliveryLabel: 'Reception / Livraison',
    pickupNotice: 'Retrait gratuit au chai - Liedekerke (sur rendez-vous)',
    paymentMethodLabel: 'Paiement',
    statusPaid: 'PAYE (PAID)',
    statusPendingSepa: 'EN ATTENTE SEPA (PENDING SEPA)',
    statusPayOnPickup: 'PAIEMENT AU RETRAIT (PAY ON PICKUP)',
    qty: 'QTE',
    descriere: 'DESCRIPTION',
    unitExcl: 'P.U. HTVA',
    vatPct: 'TVA',
    lineExcl: 'HTVA',
    lineIncl: 'TVAC',
    subtotalExcl: 'Sous-total articles HTVA',
    livrare: 'Livraison',
    gratuit: 'GRATUIT',
    inclShort: 'TVAC',
    reducere_cupon: 'Remise',
    procesare_rapida: 'Traitement Prioritaire',
    ambalare_cadou: 'Emballage Cadeau',
    reducere_card: 'Remise paiement par carte',
    totalExcl: 'Total HTVA',
    vatAmount: (pct: number) => `TVA belge (${pct}%)`,
    total_plata: 'TOTAL TVAC',
    paymentDetails: 'Informations de reglement',
    sepaBeneficiary: 'Beneficiaire',
    sepaIban: 'IBAN',
    sepaBic: 'BIC',
    sepaRef: 'Communication',
    giftPackingNote: 'Cadeau : prix masques sur bon de livraison / colis (facture acheteur avec TVA conservee).',
    owcNote: "OWC : Caisse bois d'origine demandee si disponible (6/12 fl.).",
    mesaj_cadou: 'Message Cadeau',
    notesLabel: 'Remarque',
    legal: (seller: string, bce: string, pct: number) =>
      `Document emis par ${seller} (${bce}). TVA belge ${pct}% applicable selon la legislation belge (art. 5 AR n° 1 CTVA).`,
  },
  nl: {
    factura: 'Factuur',
    proforma: 'Proformafactuur',
    data: 'Factuurdatum',
    furnizor: 'Verkoper / Leverancier',
    client: 'Klant / Facturatie',
    contact: 'Contact',
    vatLabel: 'Btw-nummer',
    bceLabel: 'KBO / Btw-nr.',
    bceOmitted: 'Lokaal aan te vullen (op aanvraag)',
    billingLabel: 'Facturatieadres',
    deliveryLabel: 'Levering / Afhaling',
    pickupNotice: 'Gratis afhaling - Liedekerke (op afspraak)',
    paymentMethodLabel: 'Betaalmethode',
    statusPaid: 'BETAALD (PAID)',
    statusPendingSepa: 'IN AFWACHTING SEPA (PENDING SEPA)',
    statusPayOnPickup: 'BETALING BIJ AFHALING (PAY ON PICKUP)',
    qty: 'AANT.',
    descriere: 'OMSCHRIJVING',
    unitExcl: 'EENH. EXCL.',
    vatPct: 'BTW',
    lineExcl: 'EXCL.',
    lineIncl: 'INCL.',
    subtotalExcl: 'Subtotaal artikelen excl. btw',
    livrare: 'Verzending',
    gratuit: 'GRATIS',
    inclShort: 'incl. btw',
    reducere_cupon: 'Korting',
    procesare_rapida: 'Prioritaire Verwerking',
    ambalare_cadou: 'Cadeauverpakking',
    reducere_card: 'Kaartbetaling Korting',
    totalExcl: 'Totaal excl. btw',
    vatAmount: (pct: number) => `Belgische btw (${pct}%)`,
    total_plata: 'TOTAAL INCL. BTW',
    paymentDetails: 'Betalingsgegevens',
    sepaBeneficiary: 'Begunstigde',
    sepaIban: 'IBAN',
    sepaBic: 'BIC',
    sepaRef: 'Mededeling',
    giftPackingNote: 'Cadeau: prijzen verborgen op pakbon / pakket (boekhoudkundige factuur behouden).',
    owcNote: 'OWC: Originele houten kist gevraagd indien beschikbaar (6/12 fl.).',
    mesaj_cadou: 'Cadeaubericht',
    notesLabel: 'Opmerking',
    legal: (seller: string, bce: string, pct: number) =>
      `Opgesteld door ${seller} (${bce}). Belgische btw ${pct}% van toepassing conform de Belgische btw-wetgeving.`,
  },
  de: {
    factura: 'Rechnung',
    proforma: 'Proforma-Rechnung',
    data: 'Ausstellungsdatum',
    furnizor: 'Verkaeufer / Lieferant',
    client: 'Kunde / Rechnungsadresse',
    contact: 'Kontakt',
    vatLabel: 'USt-IdNr.',
    bceLabel: 'ZDU / USt-IdNr.',
    bceOmitted: 'Lokal zu ergaenzen (auf Anfrage)',
    billingLabel: 'Rechnungsadresse',
    deliveryLabel: 'Lieferung / Abholung',
    pickupNotice: 'Kostenlose Abholung im Weinkeller - Liedekerke (nach Termin)',
    paymentMethodLabel: 'Zahlungsart',
    statusPaid: 'BEZAHLT (PAID)',
    statusPendingSepa: 'SEPA AUSSTEHEND (PENDING SEPA)',
    statusPayOnPickup: 'ZAHLUNG BEI ABHOLUNG (PAY ON PICKUP)',
    qty: 'MENGE',
    descriere: 'BESCHREIBUNG',
    unitExcl: 'EINZEL EXKL.',
    vatPct: 'MWST',
    lineExcl: 'EXKL.',
    lineIncl: 'INKL.',
    subtotalExcl: 'Zwischensumme exkl. MwSt.',
    livrare: 'Versand',
    gratuit: 'KOSTENLOS',
    inclShort: 'inkl. MwSt.',
    reducere_cupon: 'Rabatt',
    procesare_rapida: 'Prioritaetsbearbeitung',
    ambalare_cadou: 'Geschenkverpackung',
    reducere_card: 'Kartenzahlungsrabatt',
    totalExcl: 'Gesamt exkl. MwSt.',
    vatAmount: (pct: number) => `Belgische MwSt. (${pct}%)`,
    total_plata: 'GESAMT INKL. MWST.',
    paymentDetails: 'Zahlungshinweise',
    sepaBeneficiary: 'Beguenstigter',
    sepaIban: 'IBAN',
    sepaBic: 'BIC',
    sepaRef: 'Verwendungszweck',
    giftPackingNote: 'Geschenk: Preise auf Lieferschein / Paket ausgeblendet (Kaeuferrechnung beibehalten).',
    owcNote: 'OWC: Original-Holzkiste falls verfuegbar (6/12 Fl.).',
    mesaj_cadou: 'Geschenknachricht',
    notesLabel: 'Hinweis',
    legal: (seller: string, bce: string, pct: number) =>
      `Ausgestellt von ${seller} (${bce}). Belgische MwSt. ${pct}% gemaess belgischem Steuerrecht.`,
  },
  en: {
    factura: 'Invoice',
    proforma: 'Proforma Invoice',
    data: 'Issue Date',
    furnizor: 'Seller / Supplier',
    client: 'Customer / Bill To',
    contact: 'Contact',
    vatLabel: 'VAT No.',
    bceLabel: 'BCE/KBO / VAT',
    bceOmitted: 'To be completed locally (on request)',
    billingLabel: 'Billing address',
    deliveryLabel: 'Delivery / Pickup',
    pickupNotice: 'Free cellar pickup - Liedekerke (by appointment)',
    paymentMethodLabel: 'Payment method',
    statusPaid: 'PAID',
    statusPendingSepa: 'PENDING SEPA',
    statusPayOnPickup: 'PAY ON PICKUP',
    qty: 'QTY',
    descriere: 'DESCRIPTION',
    unitExcl: 'UNIT EXCL.',
    vatPct: 'VAT',
    lineExcl: 'EXCL.',
    lineIncl: 'INCL.',
    subtotalExcl: 'Items Subtotal Excl. VAT',
    livrare: 'Delivery',
    gratuit: 'FREE',
    inclShort: 'incl. VAT',
    reducere_cupon: 'Discount',
    procesare_rapida: 'Priority Processing',
    ambalare_cadou: 'Gift Packaging',
    reducere_card: 'Card Payment Discount',
    totalExcl: 'Total Excl. VAT',
    vatAmount: (pct: number) => `Belgian VAT (${pct}%)`,
    total_plata: 'TOTAL INCL. VAT',
    paymentDetails: 'Payment details',
    sepaBeneficiary: 'Beneficiary',
    sepaIban: 'IBAN',
    sepaBic: 'BIC',
    sepaRef: 'Reference',
    giftPackingNote: 'Gift: prices hidden on packing slip / parcel (buyer tax invoice retained).',
    owcNote: 'OWC: Original wooden case requested if available (6/12 btl.).',
    mesaj_cadou: 'Gift Message',
    notesLabel: 'Notes',
    legal: (seller: string, bce: string, pct: number) =>
      `Issued by ${seller} (${bce}). Belgian VAT ${pct}% applicable per Belgian VAT legislation.`,
  },
};

export interface InvoiceProps {
  orderData: {
    id: string;
    date: string;
    locale: 'fr' | 'nl' | 'en' | 'de';
    supplier?: {
      name?: string;
      founderName?: string;
      website?: string;
      street?: string;
      postalCode?: string;
      city?: string;
      country?: string;
      address?: string;
      email?: string;
      phone?: string;
      vatNumber?: string;
      iban?: string;
      bic?: string;
      beneficiary?: string;
      vatRatePercent?: number;
    };
    customer: {
      name: string;
      companyName?: string | null;
      vatNumber?: string | null;
      email: string;
      phone: string;
      address: string;
      billingAddress?: string;
      deliveryAddress?: string;
    };
    items: Array<{
      id?: string;
      name: string;
      price: number;
      quantity: number;
      image?: string;
      unitPriceInclEur?: number;
      unitPriceExclEur?: number;
      lineInclEur?: number;
      lineExclEur?: number;
      vatRatePercent?: number;
    }>;
    subtotal: number;
    subtotalExcl?: number;
    shipping: number;
    shippingExcl?: number;
    discount: number;
    discountExcl?: number;
    couponCode?: string | null;
    couponFreeShipping?: boolean;
    total: number;
    totalExcl?: number;
    vatAmount?: number;
    vatRatePercent?: number;
    currency: string;
    paymentMethod?: string;
    paymentStatus?: string;
    receiveMethod?: 'delivery' | 'pickup' | string;
    parcelCount?: number;
    priorityProcessing?: boolean;
    priorityCost?: number;
    giftPackaging?: boolean;
    giftCost?: number;
    isGift?: boolean;
    giftMessage?: string | null;
    requestOwc?: boolean;
    notes?: string | null;
    cardDiscount?: number;
    trackingNumber?: string | null;
  };
}

export const InvoicePDF: React.FC<InvoiceProps> = ({ orderData }) => {
  const resolvedLocale =
    orderData.locale === 'nl' || orderData.locale === 'en' || orderData.locale === 'de'
      ? orderData.locale
      : 'fr';
  const lang = translations[resolvedLocale];

  // Function to strip diacritics cleanly for standard PDF Helvetica font
  const removeDiacritics = (str: unknown) => {
    if (!str) return '';

    let text: unknown = str;
    if (typeof str === 'object' && str !== null) {
      const map = str as Record<string, unknown>;
      text = map[resolvedLocale] || map['fr'] || map['en'] || 'Wine';
    }

    return String(text)
      .replace(/€/g, 'EUR ')
      .replace(/[—–−]/g, '-')
      .replace(/[’‘]/g, "'")
      .replace(/[“”„]/g, '"')
      .replace(/[·•]/g, '-')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, '')
      .trim();
  };

  const vatRate =
    Number.isFinite(Number(orderData.vatRatePercent)) && Number(orderData.vatRatePercent) >= 0
      ? Number(orderData.vatRatePercent)
      : Number.isFinite(Number(orderData.supplier?.vatRatePercent))
      ? Number(orderData.supplier?.vatRatePercent)
      : 21;
  const vatDivisor = 1 + vatRate / 100;
  const currency = orderData.currency || 'EUR';

  const isPaid = String(orderData.paymentStatus || '').toLowerCase() === 'paid';
  const payMethodRaw = String(orderData.paymentMethod || '').toLowerCase();
  const statusText = isPaid
    ? lang.statusPaid
    : payMethodRaw === 'pickup_pay'
    ? lang.statusPayOnPickup
    : lang.statusPendingSepa;
  const docTitle = isPaid ? lang.factura : lang.proforma;

  const productItems = (orderData.items || []).filter(
    (item) => !['priority-processing', 'gift-packaging', 'card-discount'].includes(item.id || '')
  );

  const parsedCardDiscount = Number(orderData.cardDiscount || 0);

  const sellerName = removeDiacritics(orderData.supplier?.name || 'WEVINO');
  const sellerFounder = removeDiacritics(orderData.supplier?.founderName || 'Jurgen De Weghe');
  const sellerAddress = removeDiacritics(
    orderData.supplier?.address ||
      [
        orderData.supplier?.street,
        `${orderData.supplier?.postalCode || '1770'} ${orderData.supplier?.city || 'Liedekerke'}`.trim(),
        orderData.supplier?.country || 'Belgium',
      ]
        .filter(Boolean)
        .join(', ')
  );
  const sellerBce = removeDiacritics(orderData.supplier?.vatNumber || '');
  const sellerBceDisplay = sellerBce || lang.bceOmitted;

  const totalIncl = Number(orderData.total || 0);
  const totalExcl =
    typeof orderData.totalExcl === 'number'
      ? orderData.totalExcl
      : Number((totalIncl / vatDivisor).toFixed(2));
  const vatAmount =
    typeof orderData.vatAmount === 'number'
      ? orderData.vatAmount
      : Number((totalIncl - totalExcl).toFixed(2));
  const subtotalIncl = Number(orderData.subtotal || 0);
  const subtotalExcl =
    typeof orderData.subtotalExcl === 'number'
      ? orderData.subtotalExcl
      : Number((subtotalIncl / vatDivisor).toFixed(2));
  const shippingIncl = Number(orderData.shipping || 0);
  const shippingExcl =
    typeof orderData.shippingExcl === 'number'
      ? orderData.shippingExcl
      : Number((shippingIncl / vatDivisor).toFixed(2));
  const discountIncl = Math.max(0, Number(orderData.discount || 0));
  const discountExcl =
    typeof orderData.discountExcl === 'number' && orderData.discountExcl > 0
      ? orderData.discountExcl
      : Number((discountIncl / vatDivisor).toFixed(2));
  const cardDiscountExcl =
    parsedCardDiscount > 0
      ? Number((parsedCardDiscount / vatDivisor).toFixed(2))
      : 0;
  const cleanCouponCode = removeDiacritics(orderData.couponCode || '');

  const customerCompany = removeDiacritics(orderData.customer.companyName || '');
  const customerVat = removeDiacritics(orderData.customer.vatNumber || '');
  const customerPerson = removeDiacritics(orderData.customer.name || '');
  const billingAddress = removeDiacritics(
    orderData.customer.billingAddress || orderData.customer.address || ''
  );
  const isPickup = orderData.receiveMethod === 'pickup';
  const deliveryDisplay = isPickup
    ? lang.pickupNotice
    : removeDiacritics(orderData.customer.deliveryAddress || orderData.customer.address || '');

  const isGiftFlag = Boolean(orderData.isGift || orderData.giftPackaging);
  const hasBanners = isGiftFlag || Boolean(orderData.requestOwc) || Boolean(orderData.notes);

  return (
    <Document title={`Invoice-${orderData.id}`}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>{sellerName}</Text>
            <Text style={styles.tagline}>
              {orderData.supplier?.website || 'www.wevino.be'}
            </Text>
            <Text style={[styles.infoLine, { marginTop: 4 }]}>
              {sellerFounder}
            </Text>
            <Text style={styles.infoLine}>{sellerAddress}</Text>
            <Text style={styles.infoLine}>
              {lang.bceLabel}: {sellerBceDisplay}
            </Text>
            <Text style={styles.infoLine}>
              {orderData.supplier?.email || 'jdeweghe@wevino.be'}
              {orderData.supplier?.phone ? ` | ${removeDiacritics(orderData.supplier.phone)}` : ''}
            </Text>
          </View>

          <View style={styles.invoiceInfo}>
            <Text style={styles.invoiceTitle}>{docTitle}</Text>
            <Text style={styles.invoiceNumber}>{removeDiacritics(orderData.id)}</Text>
            <Text style={isPaid ? styles.statusBadgePaid : styles.statusBadge}>
              {statusText}
            </Text>
            <Text style={styles.dateLabel}>
              {lang.data}: {removeDiacritics(orderData.date)}
            </Text>
          </View>
        </View>

        {/* Customer Billing & Delivery Blocks */}
        <View style={styles.detailsSection}>
          <View style={styles.column}>
            <Text style={styles.sectionLabel}>{lang.client}</Text>
            {customerCompany ? (
              <>
                <Text style={styles.entityName}>{customerCompany}</Text>
                {customerPerson ? (
                  <Text style={styles.infoLine}>
                    {lang.contact}: {customerPerson}
                  </Text>
                ) : null}
              </>
            ) : (
              <Text style={styles.entityName}>{customerPerson || '-'}</Text>
            )}
            {customerVat ? (
              <Text style={[styles.infoLine, { fontWeight: 700 }]}>
                {lang.vatLabel}: {customerVat}
              </Text>
            ) : null}
            {billingAddress ? (
              <Text style={styles.infoLine}>{billingAddress}</Text>
            ) : null}
            {orderData.customer.email ? (
              <Text style={styles.infoLine}>{orderData.customer.email}</Text>
            ) : null}
            {orderData.customer.phone ? (
              <Text style={styles.infoLine}>{removeDiacritics(orderData.customer.phone)}</Text>
            ) : null}
          </View>

          <View style={styles.column}>
            <Text style={styles.sectionLabel}>{lang.deliveryLabel}</Text>
            <Text style={styles.entityName}>
              {isPickup ? lang.pickupNotice : deliveryDisplay || '-'}
            </Text>
            {isPickup && sellerAddress ? (
              <Text style={styles.infoLine}>{sellerAddress}</Text>
            ) : null}
            {orderData.parcelCount && !isPickup ? (
              <Text style={styles.infoLine}>DPD ({orderData.parcelCount}x)</Text>
            ) : null}
            <Text style={[styles.infoLine, { marginTop: 4 }]}>
              {lang.paymentMethodLabel}: {removeDiacritics(orderData.paymentMethod || 'SEPA')}
            </Text>
            <Text style={styles.infoLine}>{statusText}</Text>
            {orderData.trackingNumber ? (
              <Text style={styles.infoLine}>
                Tracking: {removeDiacritics(orderData.trackingNumber)}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Gift / OWC / Notes Banner (keeping all tax prices intact on invoice) */}
        {hasBanners && (
          <View style={styles.noteBox}>
            {isGiftFlag && (
              <Text style={[styles.infoLine, { fontWeight: 700, color: '#5E1724' }]}>
                {lang.giftPackingNote}
              </Text>
            )}
            {Boolean(orderData.giftMessage) && (
              <Text style={[styles.infoLine, { fontStyle: 'italic' }]}>
                {lang.mesaj_cadou}: &quot;{removeDiacritics(orderData.giftMessage)}&quot;
              </Text>
            )}
            {Boolean(orderData.requestOwc) && (
              <Text style={styles.infoLine}>{lang.owcNote}</Text>
            )}
            {Boolean(orderData.notes) && (
              <Text style={styles.infoLine}>
                {lang.notesLabel}: {removeDiacritics(orderData.notes)}
              </Text>
            )}
          </View>
        )}

        {/* Item Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={{ ...styles.tableHeaderText, ...styles.colQty }}>{lang.qty}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colDesc }}>{lang.descriere}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colUnitExcl }}>{lang.unitExcl}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colVat }}>{lang.vatPct}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colLineExcl }}>{lang.lineExcl}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colLineIncl }}>{lang.lineIncl}</Text>
          </View>

          {productItems.map((item, index) => {
            const qty = Math.max(1, Number(item.quantity) || 1);
            const itemVat =
              Number.isFinite(Number(item.vatRatePercent)) && Number(item.vatRatePercent) >= 0
                ? Number(item.vatRatePercent)
                : vatRate;
            const itemDivisor = 1 + itemVat / 100;
            const lineIncl =
              typeof item.lineInclEur === 'number'
                ? item.lineInclEur
                : Number(((item.price || 0) * qty).toFixed(2));
            const lineExcl =
              typeof item.lineExclEur === 'number'
                ? item.lineExclEur
                : Number((lineIncl / itemDivisor).toFixed(2));
            const unitExcl =
              typeof item.unitPriceExclEur === 'number'
                ? item.unitPriceExclEur
                : Number((lineExcl / qty).toFixed(2));

            return (
              <View key={index} style={styles.tableRow} wrap={false}>
                <Text style={[styles.colQty, { fontWeight: 700, color: '#5E1724' }]}>
                  {qty}x
                </Text>
                <View style={[styles.colDesc, { flexDirection: 'row', alignItems: 'center' }]}>
                  {item.image && typeof item.image === 'string' && item.image.startsWith('http') ? (
                    // eslint-disable-next-line jsx-a11y/alt-text
                    <Image src={item.image} style={styles.productThumb} />
                  ) : null}
                  <Text style={styles.productName}>{removeDiacritics(item.name)}</Text>
                </View>
                <Text style={styles.colUnitExcl}>
                  {unitExcl.toFixed(2)} {currency}
                </Text>
                <Text style={styles.colVat}>{itemVat}%</Text>
                <Text style={styles.colLineExcl}>
                  {lineExcl.toFixed(2)} {currency}
                </Text>
                <Text style={[styles.colLineIncl, { fontWeight: 700 }]}>
                  {lineIncl.toFixed(2)} {currency}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Summary & Payment Instructions */}
        <View style={styles.summarySection} wrap={false}>
          <View style={styles.paymentBox}>
            <Text style={styles.sectionLabel}>{lang.paymentDetails}</Text>
            <Text style={[styles.infoLine, { fontWeight: 700, marginBottom: 3 }]}>
              {statusText}
            </Text>
            {orderData.supplier?.iban ? (
              <>
                {orderData.supplier.beneficiary ? (
                  <Text style={styles.infoLine}>
                    {lang.sepaBeneficiary}: {removeDiacritics(orderData.supplier.beneficiary)}
                  </Text>
                ) : null}
                <Text style={styles.infoLine}>
                  {lang.sepaIban}: {removeDiacritics(orderData.supplier.iban)}
                </Text>
                {orderData.supplier.bic ? (
                  <Text style={styles.infoLine}>
                    {lang.sepaBic}: {removeDiacritics(orderData.supplier.bic)}
                  </Text>
                ) : null}
                <Text style={styles.infoLine}>
                  {lang.sepaRef}: {removeDiacritics(orderData.id)}
                </Text>
              </>
            ) : null}
          </View>

          <View style={styles.summaryBox}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{lang.subtotalExcl}</Text>
              <Text style={styles.summaryValue}>
                {subtotalExcl.toFixed(2)} {currency}
              </Text>
            </View>

            {discountIncl > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: '#176B4A' }]}>
                  {lang.reducere_cupon}
                  {cleanCouponCode ? ` (${cleanCouponCode})` : ''}
                  {` (${lang.inclShort} -${discountIncl.toFixed(2)})`}
                </Text>
                <Text style={[styles.summaryValue, { color: '#176B4A' }]}>
                  -{discountExcl.toFixed(2)} {currency}
                </Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {lang.livrare}
                {shippingIncl > 0
                  ? ` (${lang.inclShort} ${shippingIncl.toFixed(2)})`
                  : cleanCouponCode && (orderData.couponFreeShipping || discountIncl === 0)
                  ? ` (${cleanCouponCode})`
                  : ''}
              </Text>
              <Text style={styles.summaryValue}>
                {shippingIncl > 0 ? `${shippingExcl.toFixed(2)} ${currency}` : lang.gratuit}
              </Text>
            </View>

            {Boolean(orderData.priorityProcessing) && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{lang.procesare_rapida}</Text>
                <Text style={styles.summaryValue}>
                  +{(Number(orderData.priorityCost) || 6.9).toFixed(2)} {currency}
                </Text>
              </View>
            )}

            {Boolean(orderData.giftPackaging && Number(orderData.giftCost) > 0) && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{lang.ambalare_cadou}</Text>
                <Text style={styles.summaryValue}>
                  +{Number(orderData.giftCost).toFixed(2)} {currency}
                </Text>
              </View>
            )}

            {parsedCardDiscount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  {lang.reducere_card} ({lang.inclShort} -{parsedCardDiscount.toFixed(2)})
                </Text>
                <Text style={styles.summaryValue}>
                  -{cardDiscountExcl.toFixed(2)} {currency}
                </Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{lang.totalExcl}</Text>
              <Text style={styles.summaryValue}>
                {totalExcl.toFixed(2)} {currency}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{lang.vatAmount(vatRate)}</Text>
              <Text style={styles.summaryValue}>
                {vatAmount.toFixed(2)} {currency}
              </Text>
            </View>

            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>{lang.total_plata}</Text>
              <Text style={styles.grandTotalValue}>
                {totalIncl.toFixed(2)} {currency}
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.legalNotice}>
            {lang.legal(`${sellerName} - ${sellerFounder}, ${sellerAddress}`, `${lang.bceLabel}: ${sellerBceDisplay}`, vatRate)}
          </Text>
        </View>
      </Page>
    </Document>
  );
};
