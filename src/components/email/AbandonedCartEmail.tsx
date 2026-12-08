/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import { type EmailLocale, resolveEmailLocale, templateText } from '@/lib/email-i18n';

interface AbandonedCartCopy {
  heading: string;
  bodyWithCoupon: string;
  bodyDefault: string;
  cta: string;
  cart_contents: string;
  total: string;
  quantity: string;
  coupon_label: string;
  unsubscribe: string;
}

const COPY: Record<EmailLocale, AbandonedCartCopy> = {
  fr: {
    heading: "Votre sélection vous attend en cave",
    bodyWithCoupon: "Votre sélection de vins WeVino est toujours réservée. Finalisez votre commande aujourd'hui avec le code {{code}} pour bénéficier de {{value}} % de remise !",
    bodyDefault: "Vos cuvées sélectionnées chez WeVino vous attendent dans votre panier. Nos allocations étant limitées, confirmez votre commande dès maintenant !",
    cta: "FINALISER MA COMMANDE",
    cart_contents: "RÉSUMÉ DE VOTRE PANIER",
    total: "TOTAL",
    quantity: "Quantité :",
    coupon_label: "Code promotionnel :",
    unsubscribe: "Se désinscrire des e-mails marketing",
  },
  nl: {
    heading: "Uw selectie wacht op u in de kelder",
    bodyWithCoupon: "Uw geselecteerde WeVino-wijnen zijn nog voor u gereserveerd. Rond uw bestelling vandaag af met code {{code}} en geniet van {{value}}% korting!",
    bodyDefault: "Uw geselecteerde WeVino-cuvées wachten in uw winkelmand. Onze toewijzingen zijn beperkt, bevestig uw bestelling dus nu!",
    cta: "BESTELLING AFRONDEN",
    cart_contents: "OVERZICHT VAN UW WINKELMAND",
    total: "TOTAAL",
    quantity: "Aantal:",
    coupon_label: "Kortingscode:",
    unsubscribe: "Uitschrijven voor marketing-e-mails",
  },
  en: {
    heading: "Did you leave a bottle behind?",
    bodyWithCoupon: "Your selected WeVino wines are still reserved. Complete your order today with code {{code}} to enjoy {{value}}% off!",
    bodyDefault: "Your selected WeVino cuvées are waiting in your cart. Allocations are limited, so confirm your order now!",
    cta: "COMPLETE MY ORDER",
    cart_contents: "YOUR CELLAR BAG",
    total: "TOTAL",
    quantity: "Quantity:",
    coupon_label: "Promo code:",
    unsubscribe: "Unsubscribe from marketing emails",
  },
  de: {
    heading: "Ihre Auswahl wartet im Keller auf Sie",
    bodyWithCoupon: "Ihre ausgewählten WeVino-Weine sind weiterhin für Sie reserviert. Schließen Sie Ihre Bestellung heute mit dem Code {{code}} ab und sichern Sie sich {{value}} % Rabatt!",
    bodyDefault: "Ihre ausgewählten WeVino-Cuvées warten in Ihrem Warenkorb. Unsere Kontingente sind begrenzt – bestätigen Sie Ihre Bestellung jetzt!",
    cta: "BESTELLUNG ABSCHLIESSEN",
    cart_contents: "IHR WARENKORB IM ÜBERBLICK",
    total: "GESAMT",
    quantity: "Menge:",
    coupon_label: "Gutscheincode:",
    unsubscribe: "Marketing-E-Mails abbestellen",
  },
};

interface AbandonedCartEmailProps {
  customerName: string;
  items: any[];
  locale?: 'fr' | 'nl' | 'en' | 'de' | (string & {});
  cartUrl: string;
  templateData?: {
    [key: string]: any;
  };
  baseUrl?: string;
  userEmail?: string;
  couponCode?: string;
  couponValue?: number;
  currency?: string;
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

function getNumericPrice(price: any, currency = 'EUR'): number {
  if (typeof price === 'number') return isNaN(price) ? 0 : price;
  if (typeof price === 'string') {
    const parsed = parseFloat(price.replace(/[^0-9.]/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }
  if (price && typeof price === 'object') {
    const val = price[currency] ?? price['EUR'] ?? Object.values(price)[0];
    const parsed = typeof val === 'number' ? val : parseFloat(String(val).replace(/[^0-9.]/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export const AbandonedCartEmail: React.FC<Readonly<AbandonedCartEmailProps>> = ({
  customerName,
  items,
  locale = 'fr',
  cartUrl,
  templateData,
  baseUrl = "https://www.wevino.be",
  userEmail,
  couponCode,
  couponValue,
  currency = "EUR"
}) => {
  const resolvedLocale: EmailLocale = resolveEmailLocale(locale);
  const c = COPY[resolvedLocale];

  const headingText = templateText(templateData, 'heading', resolvedLocale);
  let bodyText = templateText(templateData, 'body', resolvedLocale);
  const ctaText = templateText(templateData, 'cta', resolvedLocale);

  const safeHeading = headingText || c.heading;

  if (!bodyText) {
    bodyText = couponCode && couponValue
      ? c.bodyWithCoupon.replace('{{code}}', couponCode).replace('{{value}}', String(couponValue))
      : c.bodyDefault;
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
  
  const safeCta = ctaText || c.cta;

  const staticTranslations = c;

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
          color: '#190D10' 
        }}>
          {safeHeading}
        </h1>
        <p style={{ color: '#5E1724', fontSize: '14px', maxWidth: '480px', margin: '0 auto', lineHeight: '1.6' }}>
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
            <span style={{ fontSize: '12px', color: '#6B5E60', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {staticTranslations.coupon_label}
            </span>
            <strong style={{ fontSize: '20px', color: '#5E1724', letterSpacing: '2px' }}>
              {couponCode}
            </strong>
          </div>
        )}

        <div style={{ marginTop: '28px' }}>
          <a 
            href={finalCartUrl} 
            style={{
              display: 'inline-block',
              backgroundColor: '#5E1724',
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
              color: '#190D10',
              margin: '0 0 20px 0'
            }}>
              {staticTranslations.cart_contents}
            </h2>

            {validItems.map((item, index) => {
              const itemImgUrl = safeImageUrl(item.image, baseUrl);
              const rawName = item.name;
              let itemName = 'WeVino Selection';
              if (typeof rawName === 'string') {
                itemName = rawName;
              } else if (rawName && typeof rawName === 'object') {
                const resolved = rawName[resolvedLocale] || rawName['fr'] || rawName['en'] || Object.values(rawName)[0];
                itemName = typeof resolved === 'string' ? resolved : 'WeVino Selection';
              }

              const itemPriceNum = getNumericPrice(item.price, currency);

              const rawVariant = typeof item.selectedVariant === 'string'
                ? item.selectedVariant
                : (item.selectedVariant?.name ?? item.variant ?? null);

              let variantLabel: string | null = null;
              if (typeof rawVariant === 'string') {
                variantLabel = rawVariant;
              } else if (rawVariant && typeof rawVariant === 'object') {
                const resolvedV = rawVariant[resolvedLocale] || rawVariant['fr'] || rawVariant['en'] || Object.values(rawVariant)[0];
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
                    <p style={{ fontWeight: '800', margin: '0 0 2px 0', fontSize: '14px', color: '#190D10' }}>
                      {itemName}
                    </p>
                    {variantLabel && (
                      <p style={{ color: '#8E7F82', fontSize: '11px', margin: '0 0 2px 0' }}>
                        {variantLabel}
                      </p>
                    )}
                    <p style={{ color: '#6B5E60', fontSize: '12px', margin: '0 0 2px 0' }}>
                      {staticTranslations.quantity} x{item.quantity || 1}
                    </p>
                    <p style={{ fontWeight: '800', margin: '0', fontSize: '14px', color: '#5E1724' }}>
                      {itemPriceNum.toFixed(2)} {currency}
                    </p>
                  </div>
                </div>
              );
            })}

            <div style={{ textAlign: 'right', paddingTop: '14px', borderTop: '1px solid #DED7C6' }}>
              <span style={{ fontWeight: '800', fontSize: '13px', color: '#6B5E60', textTransform: 'uppercase', marginRight: '10px' }}>
                {staticTranslations.total}:
              </span>
              <span style={{ fontWeight: '900', fontSize: '20px', color: '#190D10' }}>
                {cartTotal} {currency}
              </span>
            </div>
          </div>
        </div>
      )}
    </BaseEmailLayout>
  );
};
