/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import { getProductPrice } from '@/utils/pricing';

interface EmailTemplateProps {
  orderId: string;
  customerName: string;
  totalAmount: string;
  items: any[];
  locale: 'ro' | 'en';
  trackingNumber?: string;
  baseUrl?: string;
  currency?: string;
  templateData?: {
    heading_ro: string;
    heading_en: string;
    body_ro: string;
    body_en: string;
    cta_ro: string;
    cta_en: string;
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

const DEFAULT_FALLBACK_IMAGE = "https://media.primeratop.ro/products/main/ulei_500.jpg";

function safeImageUrl(img: string | undefined, baseUrl: string): string {
  if (!img || typeof img !== 'string') return DEFAULT_FALLBACK_IMAGE;
  const trimmed = img.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    // If it points to the dead old gym supabase, replace with current supabase or fallback
    if (trimmed.includes('buwvlmuvutfuvtxngqoi.supabase.co')) {
      return DEFAULT_FALLBACK_IMAGE;
    }
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${baseUrl || 'https://primeratop.ro'}${trimmed}`;
  }
  return DEFAULT_FALLBACK_IMAGE;
}

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  orderId,
  customerName,
  totalAmount,
  items,
  locale = 'ro',
  trackingNumber,
  baseUrl = "https://primeratop.ro",
  currency = "RON",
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
  const isEn = locale === 'en';
  
  const headingText = isEn ? templateData?.heading_en : templateData?.heading_ro;
  const bodyText = isEn ? templateData?.body_en : templateData?.body_ro;
  const ctaText = isEn ? templateData?.cta_en : templateData?.cta_ro;

  const safeWelcome = (headingText || (isEn ? "Hello, {{name}}!" : "Salut, {{name}}!")).replace('{{name}}', customerName.split(' ')[0] || '');
  const safeBody = bodyText || (isEn 
    ? "Thank you for choosing Primera Top! We are meticulously preparing your cold-pressed extra virgin olive oil selection to arrive in perfect condition." 
    : "Îți mulțumim pentru comandă și pentru încrederea acordată Primera Top. Pregătim cu grijă selecția ta de ulei de măsline extravirgin presat la rece pentru a ajunge în siguranță la tine.");
  const safeCta = ctaText || (isEn ? "TRACK ORDER PROGRESS" : "URMĂREȘTE LIVRAREA");

  const staticTranslations = isEn ? {
    thanks: "THANK YOU FOR YOUR ORDER!",
    subheading: "ORDER CONFIRMED",
    status: "ORDER STATUS: PREPARING FOR SHIPMENT",
    shipped: "ORDER DETAILS",
    upsell: "YOU MIGHT ALSO LIKE",
    upsell_desc: "Discover more of our authentic Andalusian extra-virgin selections",
    total: "TOTAL",
    buy_now: "DISCOVER",
    what_next_with_awb: "Our team is preparing your package! Below you can find your tracking number. Click the button below to view the real-time progress of your delivery.",
    what_next_no_awb: "Our team is already preparing your package! You will receive another email containing your courier tracking information as soon as it is handed over.",
    pending_awb: "PREPARING FOR DISPATCH",
    cardDiscountLabel: "Card Payment Discount"
  } : {
    thanks: "MULȚUMIM PENTRU COMANDĂ!",
    subheading: "COMANDĂ CONFIRMATĂ",
    status: "STATUS COMANDĂ: ÎN CURS DE PREGĂTIRE",
    shipped: "DETALII COMANDĂ",
    upsell: "S-AR PUTEA SĂ-ȚI PLACĂ ȘI...",
    upsell_desc: "Descoperă și alte sortimente din selecția noastră andaluză extravirgină",
    total: "TOTAL",
    buy_now: "VEZI PRODUSUL",
    what_next_with_awb: "Echipa noastră pregătește deja coletul tău! Mai jos găsești numărul de urmărire (AWB). Apasă pe buton pentru a vedea progresul în timp real.",
    what_next_no_awb: "Echipa noastră pregătește deja coletul tău! Vei primi un nou email cu numărul de AWB de îndată ce coletul este predat curierului.",
    pending_awb: "ÎN CURS DE EXPEDIERE",
    cardDiscountLabel: "Reducere plată cu cardul"
  };

  const parsedCardDiscount = cardDiscount !== undefined && !isNaN(Number(cardDiscount)) ? Number(cardDiscount) : 0;

  return (
    <BaseEmailLayout locale={locale} baseUrl={baseUrl} userEmail={userEmail}>
      
      {/* ═══ Elegant Hero Header ═══ */}
      <div style={{ textAlign: 'center', padding: '42px 24px 20px 24px' }}>
        <div style={{
          display: 'inline-block',
          backgroundColor: '#F3EFE6',
          color: '#4A5D23',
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
          color: '#16200D', 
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
          color: '#4A5D23', 
          margin: '0 0 10px 0' 
        }}>
          {safeWelcome}
        </p>
        <p style={{ 
          color: '#556345', 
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
          color: '#4A5D23',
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
            backgroundColor: '#4A5D23', 
            borderRadius: '3px' 
          }} />
        </div>

        <p style={{ 
          fontSize: '13px', 
          color: '#4A5538', 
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
            href={`https://sameday.ro/awb-tracking/?awb=${trackingNumber}`} 
            style={{
              display: 'inline-block',
              backgroundColor: '#4A5D23',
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
            color: '#656E56',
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
          borderBottom: '2px solid #16200D', 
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
            color: '#16200D',
            margin: '0'
          }}>
            {staticTranslations.shipped}
          </h2>
          <span style={{ fontSize: '12px', color: '#778266', fontWeight: '700' }}>
            #{orderId}
          </span>
        </div>

        {items.map((item, index) => {
          const itemImgUrl = safeImageUrl(item.image, baseUrl);
          const itemName = typeof item.name === 'object' && item.name !== null 
            ? (item.name[locale] || item.name['ro'] || item.name['en'] || 'Ulei Extravirgin Primera Top') 
            : (item.name || 'Ulei Extravirgin Primera Top');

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
                  color: '#16200D',
                  lineHeight: '1.3'
                }}>
                  {itemName}
                </p>
                <p style={{ color: '#778266', fontSize: '13px', margin: '0 0 4px 0' }}>
                  Cantitate: <strong style={{ color: '#16200D' }}>x{item.quantity}</strong>
                </p>
                <p style={{ fontWeight: '800', margin: '0', fontSize: '15px', color: '#4A5D23' }}>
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
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#656E56' }}>Subtotal</span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#16200D' }}>
                    {Number(subtotal).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 2. Livrare */}
            {shipping !== undefined && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#656E56' }}>
                    {isEn ? 'Shipping' : 'Livrare'}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#16200D' }}>
                    {Number(shipping) > 0 ? `${Number(shipping).toFixed(2)} ${currency}` : (isEn ? 'FREE' : 'GRATUIT')}
                  </span>
                </td>
              </tr>
            )}

            {/* 3. Reducere Cupon */}
            {discount !== undefined && Number(discount) > 0 && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#4A5D23' }}>
                    {isEn ? 'Coupon Discount' : 'Reducere Cupon'}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#4A5D23' }}>
                    -{Number(discount).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 4. Procesare Prioritară */}
            {priorityProcessing && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#656E56' }}>
                    {isEn ? 'Priority Processing' : 'Procesare Prioritară'}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#16200D' }}>
                    +{(priorityCost !== undefined ? Number(priorityCost) : getProductPrice(6.90, currency)).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 5. Împachetare Cadou */}
            {giftPackaging && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: '#656E56' }}>
                    {isEn ? 'Gift Packaging' : 'Împachetare Cadou'}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '6px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '14px', color: '#16200D' }}>
                    +{(giftCost !== undefined ? Number(giftCost) : getProductPrice(14.90, currency)).toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* Mesaj Cadou */}
            {giftMessage && (
              <tr>
                <td colSpan={2} style={{ padding: '8px 0 12px 0' }}>
                  <span style={{ fontWeight: '700', fontSize: '13px', color: '#4A5D23' }}>
                    {isEn ? 'Gift Message:' : 'Mesaj Cadou:'}
                  </span><br/>
                  <span style={{ fontSize: '13px', fontStyle: 'italic', color: '#556345' }}>"{giftMessage}"</span>
                </td>
              </tr>
            )}

            {/* 6. REDUCERE PLATĂ CARD (Apare DOAR la plăți cu cardul unde parsedCardDiscount > 0) */}
            {parsedCardDiscount > 0 && (
              <tr>
                <td style={{ verticalAlign: 'middle', padding: '8px 0', borderTop: '1px dashed #D5CEBE' }}>
                  <span style={{ fontWeight: '800', fontSize: '14px', color: '#4A5D23' }}>
                    💳 {staticTranslations.cardDiscountLabel}
                  </span>
                </td>
                <td style={{ textAlign: 'right', verticalAlign: 'middle', padding: '8px 0', borderTop: '1px dashed #D5CEBE' }}>
                  <span style={{ fontWeight: '800', fontSize: '15px', color: '#4A5D23' }}>
                    -{parsedCardDiscount.toFixed(2)} {currency}
                  </span>
                </td>
              </tr>
            )}

            {/* 7. Total Final */}
            <tr>
              <td style={{ verticalAlign: 'bottom', paddingTop: '16px', borderTop: '2px solid #16200D' }}>
                <span style={{ fontWeight: '900', fontSize: '20px', letterSpacing: '0.5px', color: '#16200D', textTransform: 'uppercase' }}>
                  {staticTranslations.total}
                </span>
              </td>
              <td style={{ textAlign: 'right', verticalAlign: 'bottom', paddingTop: '16px', borderTop: '2px solid #16200D' }}>
                <span style={{ fontWeight: '900', fontSize: '24px', letterSpacing: '-0.5px', color: '#16200D' }}>
                  {totalAmount} {currency}
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Factură atasată notice */}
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
          <span style={{ fontSize: '12px', color: '#556345', lineHeight: '1.5' }}>
            {isEn 
              ? "Your fiscal invoice has been generated and attached as a PDF document to this email." 
              : "Factura fiscală aferentă comenzii tale a fost emisă și este atașată în format PDF la acest e-mail."}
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
            color: '#16200D',
            textTransform: 'uppercase'
          }}>
            {staticTranslations.upsell}
          </h3>
          <p style={{
            fontSize: '13px',
            color: '#778266',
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
                    ? (locale === 'ro' ? (prod.name.ro || prod.name) : (prod.name.en || prod.name)) 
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
                        <a href={`${baseUrl}/${locale}/product/${prod.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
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
                              color: '#16200D' 
                            }}>
                              {productName}
                            </p>
                          </div>
                          <p style={{ 
                            color: '#4A5D23', 
                            fontWeight: '900', 
                            fontSize: '14px', 
                            margin: '0 0 14px 0' 
                          }}>
                            {getProductPrice(prod.price, currency).toFixed(2)} {currency}
                          </p>
                        </a>
                        <a 
                          href={`${baseUrl}/${locale}/product/${prod.slug}`} 
                          style={{
                            display: 'block',
                            backgroundColor: '#4A5D23',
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
