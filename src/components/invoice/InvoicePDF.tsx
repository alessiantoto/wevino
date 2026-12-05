import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';

// Fallback to built-in fonts (Helvetica) to prevent 500 errors from external fetch failures
// We'll keep the font-family label but use standard ones for stability
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#111',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 50,
    borderBottom: '2pt solid #f3f4f6',
    paddingBottom: 25,
  },
  logoContainer: {
    flexDirection: 'column',
  },
  logo: {
    fontSize: 24,
    fontWeight: 700,
    letterSpacing: -1,
    color: '#000',
  },
  tagline: {
    fontSize: 7,
    color: '#6b7280',
    marginTop: 4,
    letterSpacing: 2,
    fontWeight: 700,
    textTransform: 'uppercase',
  },
  invoiceInfo: {
    textAlign: 'right',
  },
  invoiceTitle: {
    fontSize: 24,
    fontWeight: 900,
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: '#000',
    marginBottom: 2,
  },
  invoiceNumber: {
    fontSize: 20,
    fontWeight: 700,
    color: '#000',
  },
  dateLabel: {
    color: '#6b7280',
    marginTop: 6,
    fontSize: 8,
  },
  
  // Addresses
  detailsSection: {
    flexDirection: 'row',
    marginBottom: 45,
    gap: 60,
  },
  column: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 8,
    textTransform: 'uppercase',
    color: '#9ca3af',
    marginBottom: 10,
    letterSpacing: 1,
    fontWeight: 700,
  },
  entityName: {
    fontWeight: 700,
    fontSize: 11,
    marginBottom: 4,
    color: '#000',
  },
  infoLine: {
    color: '#4b5563',
    lineHeight: 1.5,
    fontSize: 9,
  },

  // Table
  table: {
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    borderBottom: '1pt solid #000',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tableHeaderText: {
    fontSize: 8,
    fontWeight: 700,
    color: '#374151',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottom: '0.5pt solid #e5e7eb',
  },
  
  // Columns
  colImg: { width: '12%' },
  colDesc: { width: '48%' },
  colUM: { width: '8%', textAlign: 'center' },
  colQty: { width: '8%', textAlign: 'center' },
  colPrice: { width: '12%', textAlign: 'right' },
  colTotal: { width: '12%', textAlign: 'right' },
  
  productThumb: {
    width: 32,
    height: 32,
    borderRadius: 4,
    objectFit: 'cover',
  },
  productName: {
    fontWeight: 700,
    fontSize: 10,
    color: '#111',
  },
  
  // Summary
  summarySection: {
    marginTop: 35,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  summaryBox: {
    width: '45%',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottom: '0.5pt solid #f3f4f6',
  },
  summaryLabel: {
    color: '#6b7280',
    fontSize: 9,
  },
  summaryValue: {
    fontWeight: 700,
    color: '#111',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
    marginTop: 10,
  },
  grandTotalLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: '#000',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  grandTotalValue: {
    fontSize: 22,
    fontWeight: 700,
    color: '#000',
  },
  
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    borderTop: '0.5pt solid #e5e7eb',
    paddingTop: 20,
  },
  legalNotice: {
    fontSize: 7,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 1.6,
  }
});

const translations = {
  ro: {
    factura: "Factura Fiscala",
    data: "Data",
    furnizor: "Furnizor",
    client: "Client",
    descriere: "DESCRIERE PRODUS",
    um: "U.M.",
    um_val: "buc.",
    cant: "CANT.",
    pret: "PRET",
    valoare: "VALOARE",
    subtotal: "Subtotal",
    livrare: "Livrare",
    gratuit: "GRATUIT",
    reducere_cupon: "Reducere Cupon",
    procesare_rapida: "Procesare Prioritara",
    ambalare_cadou: "Impachetare Cadou",
    reducere_card: "Reducere plata card",
    mesaj_cadou: "Mesaj Cadou",
    total_plata: "TOTAL PLATA",
    legal: "Factura circula fara semnatura si stampila conform Legii 227/2015 privind Codul Fiscal. TVA neaplicabil (neplatitor de TVA)."
  },
  en: {
    factura: "Commercial Invoice",
    data: "Date",
    furnizor: "Supplier",
    client: "Customer",
    descriere: "PRODUCT DESCRIPTION",
    um: "UNIT",
    um_val: "pcs.",
    cant: "QTY",
    pret: "PRICE",
    valoare: "AMOUNT",
    subtotal: "Subtotal",
    livrare: "Shipping",
    gratuit: "FREE",
    reducere_cupon: "Coupon Discount",
    procesare_rapida: "Priority Processing",
    ambalare_cadou: "Gift Packaging",
    reducere_card: "Card Payment Discount",
    mesaj_cadou: "Gift Message",
    total_plata: "TOTAL DUE",
    legal: "Invoice issued without signature and stamp according to Law 227/2015. VAT not applicable (non-VAT payer)."
  }
};

interface InvoiceProps {
  orderData: {
    id: string;
    date: string;
    locale: 'ro' | 'en';
    customer: {
      name: string;
      email: string;
      phone: string;
      address: string;
    };
    items: Array<{
      id?: string;
      name: string;
      price: number;
      quantity: number;
      image?: string;
    }>;
    subtotal: number;
    shipping: number;
    discount: number;
    total: number;
    currency: string;
    priorityProcessing?: boolean;
    priorityCost?: number;
    giftPackaging?: boolean;
    giftCost?: number;
    giftMessage?: string | null;
    cardDiscount?: number;
  };
}

export const InvoicePDF: React.FC<InvoiceProps> = ({ orderData }) => {
  const lang = orderData.locale === 'en' ? translations.en : translations.ro;

  // Function to remove diacritics from product names as well
  const removeDiacritics = (str: any) => {
    if (!str) return "";
    
    // Safety check for localized objects
    let text = str;
    if (typeof str === 'object' && str !== null) {
      text = str[orderData.locale] || str['ro'] || str['en'] || "Produs";
    }

    return String(text)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ţ/g, "t")
      .replace(/Ţ/g, "T")
      .replace(/ş/g, "s")
      .replace(/Ş/g, "S");
  };

  // Filter out extra service pseudo-items so they only appear in the summary rows
  const productItems = (orderData.items || []).filter(
    (item: any) => !['priority-processing', 'gift-packaging', 'card-discount'].includes(item.id)
  );

  const parsedCardDiscount = Number((orderData as any).cardDiscount || 0);

  return (
    <Document title={`Invoice-${orderData.id}`}>
      <Page size="A4" style={styles.page}>
        
        {/* ═══ Header ═══ */}
        <View style={styles.header}>
          <View style={{ flexDirection: 'column', justifyContent: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#4A5D23', letterSpacing: 2 }}>PRIMERA TOP</Text>
            <Text style={{ fontSize: 8, color: '#888', marginTop: 2 }}>primeratop.ro</Text>
          </View>
          <View style={styles.invoiceInfo}>
            <Text style={styles.invoiceTitle}>{lang.factura}</Text>
            <Text style={styles.invoiceNumber}>{orderData.id}</Text>
            <Text style={styles.dateLabel}>{lang.data}: {orderData.date}</Text>
          </View>
        </View>

        {/* ═══ Details ═══ */}
        <View style={styles.detailsSection}>
          <View style={styles.column}>
            <Text style={styles.sectionLabel}>{lang.furnizor}</Text>
            <Text style={styles.entityName}>PRIMERA TOP S.R.L.</Text>
              <Text style={styles.infoLine}>CIF: 50036230</Text>
              <Text style={styles.infoLine}>Reg. com.: J05/1275/2024</Text>
              <Text style={styles.infoLine}>Str. Onestilor Nr.13A, Bl.P4, Sc.B, Et.7, Ap.707</Text>
              <Text style={styles.infoLine}>Oradea, Bihor, România</Text>
              <Text style={styles.infoLine}>office@primeratop.ro</Text>
          </View>

          <View style={styles.column}>
            <Text style={styles.sectionLabel}>{lang.client}</Text>
            <Text style={styles.entityName}>{removeDiacritics(orderData.customer.name)}</Text>
            <Text style={styles.infoLine}>{removeDiacritics(orderData.customer.address)}</Text>
            <Text style={styles.infoLine}>{orderData.customer.email}</Text>
            <Text style={styles.infoLine}>{orderData.customer.phone}</Text>
          </View>
        </View>

        {/* ═══ Table ═══ */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={{ ...styles.tableHeaderText, ...styles.colImg }}> </Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colDesc }}>{lang.descriere}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colUM }}>{lang.um}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colQty }}>{lang.cant}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colPrice }}>{lang.pret}</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colTotal }}>{lang.valoare}</Text>
          </View>

          {productItems.map((item, index) => (
            <View key={index} style={styles.tableRow} wrap={false}>
              <View style={styles.colImg}>
                {item.image && typeof item.image === 'string' && item.image.startsWith('http') && (
                  <Image src={item.image} style={styles.productThumb} />
                )}
              </View>
              <View style={styles.colDesc}>
                <Text style={styles.productName}>{removeDiacritics(item.name)}</Text>
              </View>
              <Text style={styles.colUM}>{lang.um_val}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colPrice}>{(item.price || 0).toFixed(2)}</Text>
              <Text style={styles.colTotal}>{((item.price || 0) * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* ═══ Summary ═══ */}
        <View style={styles.summarySection}>
          <View style={styles.summaryBox}>
            {/* Subtotal */}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{lang.subtotal}</Text>
              <Text style={styles.summaryValue}>{(orderData.subtotal || 0).toFixed(2)} {orderData.currency}</Text>
            </View>

            {/* Livrare */}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{lang.livrare}</Text>
              <Text style={styles.summaryValue}>
                {(orderData.shipping || 0) > 0 
                  ? `${(orderData.shipping || 0).toFixed(2)} ${orderData.currency}` 
                  : lang.gratuit}
              </Text>
            </View>

            {/* Reducere cupon */}
            {(orderData.discount || 0) > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{lang.reducere_cupon}</Text>
                <Text style={styles.summaryValue}>-{(orderData.discount || 0).toFixed(2)} {orderData.currency}</Text>
              </View>
            )}

            {/* Procesare Prioritara */}
            {Boolean((orderData as any).priorityProcessing) && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{lang.procesare_rapida}</Text>
                <Text style={styles.summaryValue}>+{(Number((orderData as any).priorityCost) || 6.90).toFixed(2)} {orderData.currency}</Text>
              </View>
            )}

            {/* Impachetare Cadou */}
            {Boolean((orderData as any).giftPackaging) && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{lang.ambalare_cadou}</Text>
                <Text style={styles.summaryValue}>+{(Number((orderData as any).giftCost) || 14.90).toFixed(2)} {orderData.currency}</Text>
              </View>
            )}

            {/* Reducere plata card */}
            {parsedCardDiscount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>{lang.reducere_card}</Text>
                <Text style={styles.summaryValue}>-{parsedCardDiscount.toFixed(2)} {orderData.currency}</Text>
              </View>
            )}

            {/* Total plata */}
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>{lang.total_plata}</Text>
              <Text style={styles.grandTotalValue}>{(orderData.total || 0).toFixed(2)} {orderData.currency}</Text>
            </View>
          </View>
        </View>

        {/* Mesaj cadou (daca exista) */}
        {Boolean((orderData as any).giftMessage) && (
          <View style={{ marginTop: 20, padding: 12, backgroundColor: '#f9fafb', borderRadius: 6, border: '0.5pt solid #e5e7eb' }}>
            <Text style={{ fontSize: 8, fontWeight: 700, color: '#4A5D23', textTransform: 'uppercase', marginBottom: 4 }}>
              {lang.mesaj_cadou}:
            </Text>
            <Text style={{ fontSize: 9, fontStyle: 'italic', color: '#374151' }}>
              "{removeDiacritics((orderData as any).giftMessage)}"
            </Text>
          </View>
        )}

        {/* \u2550\u2550\u2550 Footer \u2550\u2550\u2550 */}
        <View style={styles.footer} fixed>
          <Text style={styles.legalNotice}>
            {lang.legal}
          </Text>
        </View>

      </Page>
    </Document>
  );
};
