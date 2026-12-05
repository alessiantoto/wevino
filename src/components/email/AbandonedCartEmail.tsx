/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';

interface AbandonedCartEmailProps {
  customerName: string;
  items: any[];
  locale: 'ro' | 'en';
  cartUrl: string;
  templateData?: {
    heading_ro: string;
    heading_en: string;
    body_ro: string;
    body_en: string;
    cta_ro: string;
    cta_en: string;
  };
  baseUrl?: string;
  userEmail?: string;
  couponCode?: string;
  couponValue?: number;
  currency?: string;
}

const DEFAULT_FALLBACK_IMAGE = "https://media.primeratop.ro/products/main/ulei_500.jpg";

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
    return `${baseUrl || 'https://primeratop.ro'}${trimmed}`;
  }
  return DEFAULT_FALLBACK_IMAGE;
}

function getNumericPrice(price: any, currency = 'RON'): number {
  if (typeof price === 'number') return isNaN(price) ? 0 : price;
  if (typeof price === 'string') {
    const parsed = parseFloat(price.replace(/[^0-9.]/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }
  if (price && typeof price === 'object') {
    const val = price[currency] ?? price['RON'] ?? price['EUR'] ?? Object.values(price)[0];
    const parsed = typeof val === 'number' ? val : parseFloat(String(val).replace(/[^0-9.]/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export const AbandonedCartEmail: React.FC<Readonly<AbandonedCartEmailProps>> = ({
  customerName,
  items,
  locale = 'ro',
  cartUrl,
  templateData,
  baseUrl = "https://primeratop.ro",
  userEmail,
  couponCode,
  couponValue,
  currency = "RON"
}) => {
  const isEn = locale === 'en';
  
  const headingText = isEn ? templateData?.heading_en : templateData?.heading_ro;
  let bodyText = isEn ? templateData?.body_en : templateData?.body_ro;
  const ctaText = isEn ? templateData?.cta_en : templateData?.cta_ro;

  const safeHeading = headingText || (isEn ? "Did you leave something behind?" : "Ai uitat ceva în coș?");
  
  if (!bodyText) {
    if (couponCode && couponValue) {
      bodyText = isEn 
        ? `Your selected Primera Top olive oils are still reserved. Complete your order today and use code ${couponCode} to enjoy ${couponValue}% discount!`
        : `Selecția ta de uleiuri de măsline Primera Top este încă rezervată. Finalizează comanda astăzi și folosește codul ${couponCode} pentru a primi ${couponValue}% reducere!`;
    } else {
      bodyText = isEn
        ? "Your selected Primera Top extra virgin olive oils are waiting for you in your cart. Stocks are limited, so secure yours before they run out!"
        : "Produsele tale Primera Top te așteaptă în coș. Stocurile pentru recoltele de calitate superioară sunt limitate, așa că finalizează acum comanda!";
    }
  }

  let safeBody = bodyText;
  if (customerName) {
    const shortName = customerName.trim().split(' ')[0] || customerName;
    safeBody = safeBody.replace(/\{\{name\}\}/gi, shortName);
  }
  if (couponCode) {
    safeBody = safeBody.replace(/\{\{coupon\}\}/gi, couponCode).replace(/\{\{code\}\}/gi, couponCode);
  }
  if (couponValue) {
    safeBody = safeBody.replace(/\{\{value\}\}/gi, String(couponValue)).replace(/\{\{discount\}\}/gi, String(couponValue));
  }
  
  const safeCta = ctaText || (isEn ? "COMPLETE YOUR ORDER" : "FINALIZEAZĂ COMANDA");

  const staticTranslations = isEn ? {
    cart_contents: "YOUR CART SUMMARY",
    total: "TOTAL",
    quantity: "Quantity:",
    coupon_label: "Coupon Code:",
    unsubscribe: "Unsubscribe from marketing emails",
  } : {
    cart_contents: "REZUMATUL COȘULUI TĂU",
    total: "TOTAL",
    quantity: "Cantitate:",
    coupon_label: "Cod de Reducere:",
    unsubscribe: "Dezabonare de la e-mailuri de marketing",
  };

  const validItems = (Array.isArray(items) ? items : []).filter(
    (item) => item && !item._recoveryMeta && (item.name || item.id || item.slug)
  );

  const cartTotal = validItems.reduce((acc, item) => {
    const price = getNumericPrice(item.price, currency);
    const qty = Number(item.quantity) || 1;
    return acc + (price * qty);
  }, 0).toFixed(2);

  const finalCartUrl = couponCode
    ? (cartUrl.includes('?') ? `${cartUrl}&coupon=${encodeURIComponent(couponCode)}` : `${cartUrl}?coupon=${encodeURIComponent(couponCode)}`)
    : cartUrl;

  return (
    <BaseEmailLayout locale={locale} baseUrl={baseUrl} userEmail={userEmail}>
      {/* ═══ Heading ═══ */}
      <div style={{ textAlign: 'center', padding: '42px 24px 24px 24px' }}>
        <h1 style={{ 
          fontSize: '26px', 
          fontWeight: '900', 
          marginBottom: '14px', 
          textTransform: 'uppercase', 
          lineHeight: '1.2',
          color: '#16200D' 
        }}>
          {safeHeading}
        </h1>
        <p style={{ color: '#556345', fontSize: '14px', maxWidth: '480px', margin: '0 auto', lineHeight: '1.6' }}>
          {safeBody}
        </p>
        
        {couponCode && (
          <div style={{ 
            backgroundColor: '#FAF8F5', 
            border: '2px dashed #C9A875', 
            borderRadius: '12px', 
            padding: '16px 24px', 
            maxWidth: '300px', 
            margin: '24px auto 0 auto' 
          }}>
            <span style={{ fontSize: '12px', color: '#656E56', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {staticTranslations.coupon_label}
            </span>
            <strong style={{ fontSize: '20px', color: '#4A5D23', letterSpacing: '2px' }}>
              {couponCode}
            </strong>
          </div>
        )}

        <div style={{ marginTop: '28px' }}>
          <a 
            href={finalCartUrl} 
            style={{
              display: 'inline-block',
              backgroundColor: '#4A5D23',
              color: '#FFFFFF',
              padding: '15px 36px',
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
        </div>
      </div>

      {/* ═══ Cart Contents ═══ */}
      {validItems.length > 0 && (
        <div style={{ padding: '0 24px', marginBottom: '40px' }}>
          <div style={{ 
            backgroundColor: '#FAF8F5', 
            borderRadius: '12px', 
            padding: '24px',
            border: '1px solid #EBE5D8'
          }}>
            <h2 style={{ 
              fontSize: '12px', 
              fontWeight: '900', 
              marginBottom: '20px', 
              letterSpacing: '1.5px', 
              textTransform: 'uppercase', 
              textAlign: 'center',
              color: '#16200D',
              margin: '0 0 20px 0'
            }}>
              {staticTranslations.cart_contents}
            </h2>

            {validItems.map((item, index) => {
              const itemImgUrl = safeImageUrl(item.image, baseUrl);
              const rawName = item.name;
              let itemName = 'Ulei Extravirgin Primera Top';
              if (typeof rawName === 'string') {
                itemName = rawName;
              } else if (rawName && typeof rawName === 'object') {
                const resolved = rawName[locale] || rawName['ro'] || rawName['en'] || Object.values(rawName)[0];
                itemName = typeof resolved === 'string' ? resolved : 'Ulei Extravirgin Primera Top';
              }

              const itemPriceNum = getNumericPrice(item.price, currency);

              const rawVariant = typeof item.selectedVariant === 'string'
                ? item.selectedVariant
                : (item.selectedVariant?.name ?? item.variant ?? null);

              let variantLabel: string | null = null;
              if (typeof rawVariant === 'string') {
                variantLabel = rawVariant;
              } else if (rawVariant && typeof rawVariant === 'object') {
                const resolvedV = rawVariant[locale] || rawVariant['ro'] || rawVariant['en'] || Object.values(rawVariant)[0];
                variantLabel = typeof resolvedV === 'string' ? resolvedV : null;
              }

              return (
                <div key={index} style={{ 
                  display: 'table', 
                  width: '100%',
                  marginBottom: '14px',
                  borderBottom: '1px solid #EAE4D8',
                  paddingBottom: '14px'
                }}>
                  <div style={{ display: 'table-cell', width: '70px', verticalAlign: 'middle' }}>
                    <div style={{
                      width: '64px',
                      height: '64px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: '1px solid #E5DFD3'
                    }}>
                      <img 
                        src={itemImgUrl} 
                        alt={itemName} 
                        style={{ maxWidth: '64px', maxHeight: '64px', display: 'block', margin: '0 auto' }} 
                      />
                    </div>
                  </div>
                  <div style={{ display: 'table-cell', paddingLeft: '16px', verticalAlign: 'middle' }}>
                    <p style={{ fontWeight: '800', margin: '0 0 2px 0', fontSize: '14px', color: '#16200D' }}>
                      {itemName}
                    </p>
                    {variantLabel && (
                      <p style={{ color: '#8A917B', fontSize: '11px', margin: '0 0 2px 0' }}>
                        {variantLabel}
                      </p>
                    )}
                    <p style={{ color: '#778266', fontSize: '12px', margin: '0 0 2px 0' }}>
                      {staticTranslations.quantity} x{item.quantity || 1}
                    </p>
                    <p style={{ fontWeight: '800', margin: '0', fontSize: '14px', color: '#4A5D23' }}>
                      {itemPriceNum.toFixed(2)} {currency}
                    </p>
                  </div>
                </div>
              );
            })}

            <div style={{ textAlign: 'right', paddingTop: '14px', borderTop: '1px solid #DED7C6' }}>
              <span style={{ fontWeight: '800', fontSize: '13px', color: '#656E56', textTransform: 'uppercase', marginRight: '10px' }}>
                {staticTranslations.total}:
              </span>
              <span style={{ fontWeight: '900', fontSize: '20px', color: '#16200D' }}>
                {cartTotal} {currency}
              </span>
            </div>
          </div>
        </div>
      )}
      
      {/* Unsubscribe link */}
      {userEmail && (
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <a 
            href={`${baseUrl}/${locale}/dezabonare?email=${encodeURIComponent(userEmail)}`} 
            style={{ color: '#8A917B', fontSize: '11px', textDecoration: 'underline' }}
          >
            {staticTranslations.unsubscribe}
          </a>
        </div>
      )}
    </BaseEmailLayout>
  );
};
