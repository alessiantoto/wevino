import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';

interface WelcomeDiscountEmailProps {
  customerName: string;
  locale: 'ro' | 'en';
  templateData?: {
    subject_ro: string;
    subject_en: string;
    heading_ro: string;
    heading_en: string;
    body_ro: string;
    body_en: string;
    cta_ro: string;
    cta_en: string;
  };
  userEmail?: string;
  baseUrl?: string;
  couponCode?: string;
  couponValue?: number;
  pdfUrl?: string;
  isReview?: boolean;
}

export const WelcomeDiscountEmail: React.FC<Readonly<WelcomeDiscountEmailProps>> = ({
  customerName,
  locale = 'ro',
  templateData,
  userEmail,
  baseUrl = "https://primeratop.ro",
  couponCode = "PRIMERA5",
  couponValue = 5,
  pdfUrl = "/guides/ghid-uleiuri-primera.pdf",
  isReview = false
}) => {
  const isEn = locale === 'en';
  const welcomeText = isEn ? templateData?.heading_en : templateData?.heading_ro;
  const bodyText = isEn ? templateData?.body_en : templateData?.body_ro;
  const ctaText = isEn ? templateData?.cta_en : templateData?.cta_ro;
  
  // Fallbacks with Primera Top Olive Oil branding
  const defaultWelcome = isReview 
    ? (isEn ? `Thank you for your review, ${customerName}!` : `Îți mulțumim pentru recenzie, ${customerName}!`)
    : (isEn ? `Welcome to Primera Top, ${customerName}!` : `Bun venit în universul Primera Top, ${customerName}!`);
    
  const defaultBody = isReview
    ? (isEn 
      ? `As a token of our appreciation, we are offering you a ${couponValue}% discount for your next order.` 
      : `Drept mulțumire, îți oferim un cod de reducere de ${couponValue}% pentru următoarea ta comandă.`)
    : (isEn 
      ? `Thank you for joining Primera Top. We are delighted to gift you our recipe guide and a special ${couponValue}% discount for your first order.` 
      : `Ne bucurăm că te-ai alăturat comunității Primera Top. Îți oferim cadou Ghidul de Rețete Culinare și un cod de reducere de ${couponValue}% pentru prima ta comandă.`);

  const safeWelcome = welcomeText || defaultWelcome;
  let safeBody = bodyText || defaultBody;
  
  if (bodyText) {
    safeBody = bodyText
      .replace(/{{coupon_value}}/g, String(couponValue))
      .replace(/{{coupon_code}}/g, couponCode);
  }
  const safeCta = ctaText || (isEn ? "SHOP THE COLLECTION" : "DESCOPERĂ COLECȚIA");
  const discountTitle = isReview 
    ? (isEn ? "YOUR REVIEW DISCOUNT CODE" : "CODUL TĂU DE REDUCERE PENTRU RECENZIE")
    : (isEn ? "YOUR WELCOME DISCOUNT CODE" : "CODUL TĂU DE REDUCERE DE BUN VENIT");
  const discountDesc = isEn ? `Use this code at checkout to receive ${couponValue}% off your order.` : `Folosește codul de mai jos la finalizarea comenzii pentru a primi ${couponValue}% reducere.`;

  const downloadLink = pdfUrl.startsWith('http') ? pdfUrl : `${baseUrl}${pdfUrl}`;

  return (
    <BaseEmailLayout locale={locale} baseUrl={baseUrl} userEmail={userEmail}>
      {/* ═══ Content ═══ */}
      <div style={{ padding: '40px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '900', color: '#1A200C', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.5px' }}>
          {safeWelcome}
        </h2>
        <p style={{ fontSize: '15px', color: '#4A5538', lineHeight: '1.6', marginBottom: '35px', maxWidth: '480px', margin: '0 auto 35px' }}>
          {safeBody}
        </p>

        {/* ═══ PDF Guide Download Box ═══ */}
        {pdfUrl && (
          <div style={{ 
            backgroundColor: '#F8F6F0', 
            border: '2px solid #C9A875', 
            borderRadius: '16px', 
            padding: '30px 24px',
            marginBottom: '35px',
            textAlign: 'center'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#1A200C', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {isEn ? "Olive Oil Recipe Guide (PDF)" : "Ghidul de Rețete Culinare (PDF)"}
            </h3>
            <p style={{ fontSize: '13px', color: '#666', lineHeight: '1.5', margin: '0 auto 20px auto', maxWidth: '420px' }}>
              {isEn 
                ? "Your guide to extra virgin olive oil pairings: delicious ideas for salads, roasts, seafood, and Mediterranean dishes."
                : "Ghidul tău practic de asocieri culinare: idei delicioase pentru salate, fripturi, pește, paste și preparate mediteraneene."}
            </p>
            <a href={downloadLink} target="_blank" rel="noopener noreferrer" style={{
              display: 'inline-block',
              backgroundColor: '#4A5D23',
              color: '#ffffff',
              padding: '14px 36px',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: '900',
              fontSize: '12px',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}>
              {isEn ? "Download PDF Guide ↓" : "Descarcă Ghidul PDF ↓"}
            </a>
          </div>
        )}

        {/* ═══ Discount Box ═══ */}
        <div style={{ 
          backgroundColor: '#ffffff', 
          border: '2px dashed #4A5D23', 
          borderRadius: '16px', 
          padding: '35px 24px',
          marginBottom: '40px'
        }}>
          <p style={{ fontSize: '11px', fontWeight: '900', letterSpacing: '2px', color: '#7C8A65', marginBottom: '12px', textTransform: 'uppercase' }}>
            {discountTitle}
          </p>
          <div style={{ 
            fontSize: '40px', 
            fontWeight: '900', 
            color: '#1A200C', 
            margin: '0 0 12px 0', 
            letterSpacing: '5px',
            backgroundColor: '#F4F7EE',
            padding: '12px',
            borderRadius: '12px',
            display: 'inline-block',
            border: '1px solid #E2E8D8'
          }}>
            {couponCode}
          </div>
          <p style={{ fontSize: '13px', color: '#666', margin: '0 0 25px 0' }}>
            {discountDesc}
          </p>
          
          <a href={`${baseUrl}/${locale}/shop`} style={{
            display: 'inline-block',
            backgroundColor: '#1A200C',
            color: '#ffffff',
            padding: '16px 44px',
            borderRadius: '10px',
            textDecoration: 'none',
            fontWeight: '900',
            fontSize: '12px',
            letterSpacing: '1.5px',
            textTransform: 'uppercase'
          }}>
            {safeCta}
          </a>
        </div>
      </div>
    </BaseEmailLayout>
  );
};
