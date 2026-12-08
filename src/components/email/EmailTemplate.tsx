/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import { getProductPrice } from '@/utils/pricing';
import { type EmailLocale, resolveEmailLocale, templateText, localizedName, buildTrackingUrl } from '@/lib/email-i18n';

interface EmailTemplateProps {
  orderId: string;
  customerName: string;
  totalAmount: string;
  items: any[];
  locale?: 'fr' | 'nl' | 'en' | 'de' | (string & {});
  trackingNumber?: string;
  baseUrl?: string;
  currency?: string;
  templateData?: {
    [key: string]: any;
  };
  userEmail?: string;
  upsellProducts?: any[];
  subtotal?: number | string;
  discount?: number | string;
  shipping?: number | string;
  priorityProcessing?: boolean;
  priorityCost?: number | string;
  giftPackaging?: boolean;
  giftCost?: number | string;
  giftMessage?: string | null;
  cardDiscount?: number | string;
}

const DEFAULT_FALLBACK_IMAGE = "https://www.wevino.be/images/wevino-logo.jpg";

function safeImageUrl(img: string | undefined, baseUrl: string): string {
  if (!img || typeof img !== 'string') return DEFAULT_FALLBACK_IMAGE;
  const trimmed = img.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    if (trimmed.includes('buwvlmuvutfuvtxngqoi.supabase.co')) {
      return DEFAULT_FALLBACK_IMAGE;
    }
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${baseUrl || 'https://www.wevino.be'}${trimmed}`;
  }
  return DEFAULT_FALLBACK_IMAGE;
}

interface OrderEmailCopy {
  greeting: string;
  defaultBody: string;
  defaultCta: string;
  thanks: string;
  subheading: string;
  status: string;
  shipped: string;
  upsell: string;
  upsell_desc: string;
  total: string;
  buy_now: string;
  what_next_with_awb: string;
  what_next_no_awb: string;
  pending_awb: string;
  cardDiscountLabel: string;
  quantity: string;
  subtotalLabel: string;
  shippingLabel: string;
  freeLabel: string;
  couponLabel: string;
  priorityLabel: string;
  giftLabel: string;
  giftMessageLabel: string;
  invoiceNotice: string;
}

const COPY: Record<EmailLocale, OrderEmailCopy> = {
  fr: {
    greeting: "Bonjour, {{name}} !",
    defaultBody: "Merci d'avoir choisi WeVino ! Nous préparons avec soin votre sélection de vins depuis notre cave de Liedekerke.",
    defaultCta: "SUIVRE MA COMMANDE",
    thanks: "MERCI POUR VOTRE COMMANDE !",
    subheading: "COMMANDE CONFIRMÉE",
    status: "STATUT : EN COURS DE PRÉPARATION",
    shipped: "DÉTAILS DE LA COMMANDE",
    upsell: "VOUS AIMEREZ AUSSI",
    upsell_desc: "Découvrez d'autres Grands Crus et cuvées de notre cave à Liedekerke",
    total: "TOTAL",
    buy_now: "DÉCOUVRIR",
    what_next_with_awb: "Notre équipe prépare votre colis ! Cliquez ci-dessous pour suivre votre livraison en temps réel.",
    what_next_no_awb: "Notre équipe prépare déjà votre colis ! Vous recevrez un nouvel e-mail avec le lien de suivi dès son expédition.",
    pending_awb: "EN COURS DE PRÉPARATION",
    cardDiscountLabel: "Remise paiement par carte",
    quantity: "Quantité :",
    subtotalLabel: "Sous-total",
    shippingLabel: "Livraison",
    freeLabel: "OFFERTE",
    couponLabel: "Code promotionnel",
    priorityLabel: "Traitement prioritaire",
    giftLabel: "Emballage cadeau",
    giftMessageLabel: "Message cadeau :",
    invoiceNotice: "Votre facture a été émise et jointe au format PDF à cet e-mail.",
  },
  nl: {
    greeting: "Hallo, {{name}}!",
    defaultBody: "Bedankt voor uw keuze voor WeVino! Wij stellen uw wijnselectie uit onze kelder in Liedekerke zorgvuldig samen.",
    defaultCta: "MIJN BESTELLING VOLGEN",
    thanks: "BEDANKT VOOR UW BESTELLING!",
    subheading: "BESTELLING BEVESTIGD",
    status: "STATUS: WORDT VOORBEREID",
    shipped: "BESTELGEGEVENS",
    upsell: "DIT ZOU U OOK KUNNEN BEVALLEN",
    upsell_desc: "Ontdek meer Grands Crus en fijne wijnen uit onze kelder in Liedekerke",
    total: "TOTAAL",
    buy_now: "ONTDEKKEN",
    what_next_with_awb: "Ons team bereidt uw pakket voor! Klik hieronder om uw levering in real time te volgen.",
    what_next_no_awb: "Ons team bereidt uw pakket al voor! U ontvangt een nieuwe e-mail met de trackinglink zodra het is verzonden.",
    pending_awb: "WORDT VOORBEREID",
    cardDiscountLabel: "Korting bij kaartbetaling",
    quantity: "Aantal:",
    subtotalLabel: "Subtotaal",
    shippingLabel: "Verzending",
    freeLabel: "GRATIS",
    couponLabel: "Kortingscode",
    priorityLabel: "Voorrangsverwerking",
    giftLabel: "Geschenkverpakking",
    giftMessageLabel: "Geschenkbericht:",
    invoiceNotice: "Uw factuur is opgesteld en als pdf aan deze e-mail toegevoegd.",
  },
  en: {
    greeting: "Hello, {{name}}!",
    defaultBody: "Thank you for choosing WeVino! We are carefully preparing your wine selection from our Liedekerke cellar.",
    defaultCta: "TRACK MY ORDER",
    thanks: "THANK YOU FOR YOUR ORDER!",
    subheading: "ORDER CONFIRMED",
    status: "STATUS: PREPARING FOR SHIPMENT",
    shipped: "ORDER DETAILS",
    upsell: "YOU MIGHT ALSO LIKE",
    upsell_desc: "Discover more Grands Crus and fine wines from our Liedekerke cellar",
    total: "TOTAL",
    buy_now: "DISCOVER",
    what_next_with_awb: "Our team is preparing your parcel! Click below to follow your delivery in real time.",
    what_next_no_awb: "Our team is already preparing your parcel! You will receive another email with your tracking link as soon as it ships.",
    pending_awb: "PREPARING FOR DISPATCH",
    cardDiscountLabel: "Card payment discount",
    quantity: "Quantity:",
    subtotalLabel: "Subtotal",
    shippingLabel: "Shipping",
    freeLabel: "FREE",
    couponLabel: "Promo code",
    priorityLabel: "Priority processing",
    giftLabel: "Gift packaging",
    giftMessageLabel: "Gift message:",
    invoiceNotice: "Your invoice has been issued and attached to this email as a PDF.",
  },
  de: {
    greeting: "Guten Tag, {{name}}!",
    defaultBody: "Vielen Dank, dass Sie sich für WeVino entschieden haben! Wir stellen Ihre Weinauswahl aus unserem Keller in Liedekerke sorgfältig zusammen.",
    defaultCta: "BESTELLUNG VERFOLGEN",
    thanks: "VIELEN DANK FÜR IHRE BESTELLUNG!",
    subheading: "BESTELLUNG BESTÄTIGT",
    status: "STATUS: WIRD VORBEREITET",
    shipped: "BESTELLDETAILS",
    upsell: "DAS KÖNNTE IHNEN AUCH GEFALLEN",
    upsell_desc: "Entdecken Sie weitere Grands Crus und edle Weine aus unserem Keller in Liedekerke",
    total: "GESAMT",
    buy_now: "ENTDECKEN",
    what_next_with_awb: "Unser Team bereitet Ihr Paket vor! Klicken Sie unten, um Ihre Lieferung in Echtzeit zu verfolgen.",
    what_next_no_awb: "Unser Team bereitet Ihr Paket bereits vor! Sobald es versandt wurde, erhalten Sie eine weitere E-Mail mit dem Tracking-Link.",
    pending_awb: "IN VORBEREITUNG",
    cardDiscountLabel: "Rabatt bei Kartenzahlung",
    quantity: "Menge:",
    subtotalLabel: "Zwischensumme",
    shippingLabel: "Versand",
    freeLabel: "KOSTENLOS",
    couponLabel: "Gutscheincode",
    priorityLabel: "Vorrangige Bearbeitung",
    giftLabel: "Geschenkverpackung",
    giftMessageLabel: "Geschenknachricht:",
    invoiceNotice: "Ihre Rechnung wurde erstellt und als PDF an diese E-Mail angehängt.",
  },
};

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  orderId,
  customerName,
  totalAmount,
  items,
  locale = 'fr',
  trackingNumber,
  baseUrl = "https://www.wevino.be",
  currency = "EUR",
  templateData,
  userEmail,
  upsellProducts = [],
  subtotal,
  discount,
  cardDiscount,
  shipping,
  priorityProcessing,
  priorityCost,
  giftPackaging,
  giftCost,
  giftMessage
}) => {
  const resolvedLocale: EmailLocale = resolveEmailLocale(locale);
  const headingText = templateText(templateData, 'heading', resolvedLocale);
  const bodyText = templateText(templateData, 'body', resolvedLocale);
  const ctaText = templateText(templateData, 'cta', resolvedLocale);
  const c = COPY[resolvedLocale];

  const safeWelcome = (headingText || c.greeting).replace('{{name}}', customerName.split(' ')[0] || '');
  const safeBody = bodyText || c.defaultBody;
  const safeCta = ctaText || c.defaultCta;
  const staticTranslations = c;

  const parsedCardDiscount = cardDiscount !== undefined && !isNaN(Number(cardDiscount)) ? Number(cardDiscount) : 0;

  return (
    <BaseEmailLayout locale={locale} baseUrl={baseUrl} userEmail={userEmail}>
      
      {/* ═══ Elegant Hero Header ═══ */}
      <div style={{ textAlign: 'center', padding: '42px 24px 20px 24px' }}>
        <div style={{
          display: 'inline-block',
          backgroundColor: '#F3EFE6',
          color: '#5E1724',
          fontSize: '11px',
          fontWeight: '800',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          padding: '6px 14px',
          borderRadius: '20px',
          marginBottom: '14px',
          border: '1px solid #E2D9C8'
        }}>
          {staticTranslations.subheading}
        </div>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '900', 
          color: '#190D10', 
          margin: '0 0 10px 0', 
          textTransform: 'uppercase', 
          letterSpacing: '-0.5px',
          lineHeight: '1.2' 
        }}>
          {staticTranslations.thanks}
        </h1>
        <p style={{ 
          fontSize: '17px', 
          fontWeight: '700', 
          color: '#5E1724', 
          margin: '0 0 10px 0' 
        }}>
          {safeWelcome}
        </p>
        <p style={{ 
          color: '#5E1724', 
          fontSize: '14px', 
          maxWidth: '480px', 
          margin: '0 auto', 
          lineHeight: '1.6' 
        }}>
          {safeBody}
        </p>
      </div>

      {/* ═══ Luxury Status Card (Warm Cream + Olive) ═══ */}
      <div style={{ 
        backgroundColor: '#FAF8F5', 
        borderRadius: '14px', 
        padding: '32px 24px', 
        margin: '10px 24px 35px 24px',
        textAlign: 'center',
        border: '1px solid #EBE5D8',
        boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
      }}>
        <div style={{ 
          fontSize: '11px', 
          fontWeight: '800', 
          letterSpacing: '2px', 
          color: '#5E1724',
          marginBottom: '16px',
          textTransform: 'uppercase'
        }}>
          {staticTranslations.status}
        </div>
        
        {/* Progress bar */}
        <div style={{ 
          height: '6px', 
          backgroundColor: '#E6E0D2', 
          borderRadius: '3px', 
          width: '100%', 
          marginBottom: '20px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ 
            width: trackingNumber ? '100%' : '50%', 
            height: '100%', 
            backgroundColor: '#5E1724', 
            borderRadius: '3px' 
          }} />
        </div>

        <p style={{ 
          fontSize: '13px', 
          color: '#3D0E17', 
          margin: '0 0 24px 0', 
          lineHeight: '1.6',
          maxWidth: '440px',
          marginLeft: 'auto',
          marginRight: 'auto'
        }}>
          {trackingNumber ? staticTranslations.what_next_with_awb : staticTranslations.what_next_no_awb}
        </p>
        
        {trackingNumber ? (
          <a 
            href={buildTrackingUrl(undefined, trackingNumber, resolvedLocale)} 
            style={{
              display: 'inline-block',
              backgroundColor: '#5E1724',
              color: '#FFFFFF',
              padding: '14px 28px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '800',
              fontSize: '13px',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              boxShadow: '0 3px 12px rgba(74, 93, 35, 0.25)'
            }}
          >
            {safeCta}
          </a>
        ) : (
          <span style={{
            display: 'inline-block',
            backgroundColor: '#EFEAE1',
            color: '#6B5E60',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: '800',
            fontSize: '12px',
            letterSpacing: '1px',
            textTransform: 'uppercase',
            border: '1px solid #DED7C6'
          }}>
            {staticTranslations.pending_awb}
          </span>
        )}
      </div>

      {/* ═══ Order Details / Items ═══ */}
      <div style={{ padding: '0 24px', marginBottom: '40px' }}>
        <div style={{ 
          borderBottom: '2px solid #190D10', 
          paddingBottom: '12px', 
          marginBottom: '22px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ 
            fontSize: '13px', 
            fontWeight: '900', 
            letterSpacing: '1.5px', 
            textTransform: 'uppercase', 
            color: '#190D10',
            margin: '0'
          }}>
            {staticTranslations.shipped}
          </h2>
          <span style={{ fontSize: '12px', color: '#6B5E60', fontWeight: '700' }}>
            #{orderId}
          </span>
        </div>

        {items.map((item, index) => {
          const itemImgUrl = safeImageUrl(item.image, baseUrl);
          const itemName = typeof item.name === 'object' && item.name !== null 
            ? localizedName(item.name, resolvedLocale, 'WeVino') 
            : (item.name || 'WeVino');

          return (
            <div key={index} style={{ 
              display: 'table', 
              width: '100%',
              marginBottom: '16px',
              borderBottom: '1px solid #EFEAE1',
              paddingBottom: '16px'
            }}>
              <div style={{ display: 'table-cell', width: '84px', verticalAlign: 'middle' }}>
                <div style={{ 
                  width: '80px',
                  height: '80px',
                  backgroundColor: '#FAF8F5',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: '1px solid #E8E2D5',
                  textAlign: 'center'
                }}>
                  <img 
                    src={itemImgUrl} 
                    alt={itemName} 
                    style={{ 
                      maxWidth: '64px', 
                      maxHeight: '64px',
                      display: 'block',
                      margin: '0 auto'
                    }} 
                  />
                </div>
              </div>
              <div style={{ display: 'table-cell', paddingLeft: '18px', verticalAlign: 'middle' }}>
                <p style={{ 
                  fontWeight: '800', 
                  margin: '0 0 4px 0', 
                  fontSize: '15px', 
                  color: '#190D10',
                  lineHeight: '1.3'
                }}>
                  {itemName}
                </p>
                <p style={{ color: '#6B5E60', fontSize: '13px', margin: '0 0 4px 0' }}>
                  {staticTranslations.quantity} <strong style={{ color: '#190D10' }}>x{item.quantity}</strong>
                </p>
                <p style={{ fontWeight: '800', margin: '0', fontSize: '15px', color: '#5E1724' }}>
                  {item.price} {currency}
                </p>
              </div>
            </div>
          );
        })}

        {/* Breakdown table */}
        <table style={{ width: '100%', borderTop: '1px solid #EFEAE1', marginTop: '20px', paddingTop: '16px' }}>
          <tbody>
            {/* 1. Subtotal */}
            {subtotal !== undefined && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#6B5E60' }}>{c.subtotalLabel}</span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#190D10' }}>
                    {Number(subtotal).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 2. Shipping */}
            {shipping !== undefined && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#6B5E60' }}>
                    {c.shippingLabel}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#190D10' }}>
                    {Number(shipping) > 0 ? `${Number(shipping).toFixed(2)} ${currency}` : c.freeLabel}
                  </span>
                </td>
              </tr>
            )}

            {/* 3. Coupon Discount */}
            {discount !== undefined && Number(discount) > 0 && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#5E1724' }}>
                    {c.couponLabel}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#5E1724' }}>
                    -{Number(discount).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 4. Priority Processing */}
            {priorityProcessing && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#6B5E60' }}>
                    {c.priorityLabel}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#190D10' }}>
                    +{(priorityCost !== undefined ? Number(priorityCost) : getProductPrice(6.90, currency)).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 5. Gift Packaging */}
            {giftPackaging && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#6B5E60' }}>
                    {c.giftLabel}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#190D10' }}>
                    +{(giftCost !== undefined ? Number(giftCost) : getProductPrice(14.90, currency)).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* Gift Message */}
            {giftMessage && (
              <tr>
                <td colSpan={2} style={{ padding: '8px 0 12px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '13px', color: '#5E1724' }}>
                    {c.giftMessageLabel}
                  </span><br/>
                  <span style={{ fontSize: '13px', fontStyle: 'italic', color: '#5E1724' }}>"{giftMessage}"</span>
                </td>
              </tr>
            )}

            {/* 6. Card Payment Discount */}
            {parsedCardDiscount > 0 && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '8px 0', borderTop: '1px dashed #D5CEBE' }}>
                  <span style={{ fontWeight: '800', fontSize: '14px', color: '#5E1724' }}>
                    💳 {staticTranslations.cardDiscountLabel}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '8px 0', borderTop: '1px dashed #D5CEBE' }}>
                  <span style={{ fontWeight: '800', fontSize: '15px', color: '#5E1724' }}>
                    -{parsedCardDiscount.toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 7. Total Final */}
            <tr>
              <td style={{ verticalAlign: 'bottom', paddingTop: '16px', borderTop: '2px solid #190D10' }}>
                <span style={{ fontWeight: '900', fontSize: '20px', letterSpacing: '0.5px', color: '#190D10', textTransform: 'uppercase' }}>
                  {staticTranslations.total}
                </span>
              </td>
              <td style={{ textAlign: 'right', verticalAlign: 'bottom', paddingTop: '16px', borderTop: '2px solid #190D10' }}>
                <span style={{ fontWeight: '900', fontSize: '24px', letterSpacing: '-0.5px', color: '#190D10' }}>
                  {totalAmount} {currency}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Invoice attached notice */}
        <div style={{
          marginTop: '24px',
          padding: '12px 16px',
          backgroundColor: '#FAF8F5',
          borderRadius: '8px',
          border: '1px solid #EBE5D8',
          display: 'flex',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '20px', marginRight: '10px' }}>📎</span>
          <span style={{ fontSize: '12px', color: '#5E1724', lineHeight: '1.5' }}>
            {c.invoiceNotice}
          </span>
        </div>
      </div>

      {/* ═══ Upsell Section (Luxury Cream Card) ═══ */}
      {upsellProducts && upsellProducts.length > 0 && (
        <div style={{ 
          padding: '40px 24px 45px 24px', 
          textAlign: 'center', 
          backgroundColor: '#FAF8F5',
          borderTop: '1px solid #EFEAE1'
        }}>
          <h3 style={{ 
            fontSize: '16px', 
            fontWeight: '900', 
            marginBottom: '6px', 
            letterSpacing: '1px',
            color: '#190D10',
            textTransform: 'uppercase'
          }}>
            {staticTranslations.upsell}
          </h3>
          <p style={{
            fontSize: '13px',
            color: '#6B5E60',
            margin: '0 auto 28px auto',
            maxWidth: '420px'
          }}>
            {staticTranslations.upsell_desc}
          </p>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                {upsellProducts.slice(0, 2).map((prod, idx) => {
                  const productName = typeof prod.name === 'object' 
                    ? (prod.name[resolvedLocale] || prod.name.fr || prod.name.en || prod.name) 
                    : prod.name;
                  const prodImg = safeImageUrl(prod.image, baseUrl);

                  return (
                    <td key={idx} style={{ width: '50%', padding: '0 8px', verticalAlign: 'top' }}>
                      <div style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '12px',
                        padding: '16px',
                        border: '1px solid #E8E2D5',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                      }}>
                        <a href={`${baseUrl}/${resolvedLocale}/product/${prod.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <div style={{ 
                            overflow: 'hidden', 
                            borderRadius: '8px', 
                            backgroundColor: '#FAF8F5',
                            marginBottom: '12px',
                            textAlign: 'center'
                          }}>
                            <img 
                              src={prodImg} 
                              alt={productName}
                              style={{ 
                                maxWidth: '100%', 
                                maxHeight: '140px',
                                display: 'block',
                                margin: '0 auto' 
                              }} 
                            />
                          </div>
                          <div style={{ minHeight: '38px', marginBottom: '8px' }}>
                            <p style={{ 
                              fontWeight: '800', 
                              margin: '0', 
                              fontSize: '13px', 
                              lineHeight: '1.3',
                              color: '#190D10' 
                            }}>
                              {productName}
                            </p>
                          </div>
                          <p style={{ 
                            color: '#5E1724', 
                            fontWeight: '900', 
                            fontSize: '14px', 
                            margin: '0 0 14px 0' 
                          }}>
                            {getProductPrice(prod.price, currency).toFixed(2)} {currency}
                          </p>
                        </a>
                        <a 
                          href={`${baseUrl}/${resolvedLocale}/product/${prod.slug}`} 
                          style={{
                            display: 'block',
                            backgroundColor: '#5E1724',
                            color: '#FFFFFF',
                            padding: '10px 0',
                            borderRadius: '6px',
                            textDecoration: 'none',
                            fontSize: '11px',
                            fontWeight: '800',
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase'
                          }}
                        >
                          {staticTranslations.buy_now}
                        </a>
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}

    </BaseEmailLayout>
  );
};
