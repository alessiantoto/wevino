/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';

interface ReviewEmailTemplateProps {
  orderId: string;
  customerName: string;
  items: any[];
  locale: 'ro' | 'en';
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

export const ReviewEmailTemplate: React.FC<Readonly<ReviewEmailTemplateProps>> = ({
  orderId,
  customerName,
  items,
  locale = 'ro',
  templateData,
  baseUrl = "https://primeratop.ro",
  userEmail
}) => {
  const isEn = locale === 'en';
  
  const welcomeText = isEn ? "Hello" : "Salut";
  const bodyText = isEn ? templateData?.body_en : templateData?.body_ro;
  const ctaText = isEn ? templateData?.cta_en : templateData?.cta_ro;
  
  const safeBody = bodyText || (isEn 
    ? "We would be grateful if you shared your impressions on our extra-virgin olive oil. Your honest review helps fellow connoisseurs discover authentic Andalusian flavor, and it only takes a moment." 
    : "Suntem recunoscători dacă ai putea să ne spui cum ți se par produsele noastre de ulei de măsline extravirgin. Părerea ta ajută comunitatea iubitorilor de gastronomie autentică și durează doar câteva secunde.");
  const dislikeText = ctaText ? ctaText.split('|')[0]?.trim() : (isEn ? "Not impressed" : "Nu mi-a plăcut");
  const loveText = ctaText ? ctaText.split('|')[1]?.trim() : (isEn ? "Exceptional!" : "Excepțional!");

  return (
    <BaseEmailLayout locale={locale} baseUrl={baseUrl} userEmail={userEmail}>
      <div style={{ padding: '42px 24px', maxWidth: '600px', margin: '0 auto', backgroundColor: '#ffffff' }}>
        
        <p style={{ fontSize: '18px', fontWeight: '800', color: '#16200D', margin: '0 0 12px 0' }}>
          {welcomeText} {customerName.split(' ')[0] || customerName},
        </p>
        <p style={{ fontSize: '14px', color: '#556345', lineHeight: '1.6', margin: '0 0 40px 0' }}>
          {safeBody}
        </p>

        {items.map((item, index) => {
          const itemImgUrl = safeImageUrl(item.image, baseUrl);
          const itemName = typeof item.name === 'object' && item.name !== null 
            ? (item.name[locale] || item.name['ro'] || item.name['en'] || 'Ulei Extravirgin Primera Top') 
            : (item.name || 'Ulei Extravirgin Primera Top');

          return (
            <div key={index} style={{ textAlign: 'center', marginBottom: '50px' }}>
              <div style={{ 
                width: '180px', 
                height: '180px',
                margin: '0 auto 18px auto', 
                backgroundColor: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}>
                <img 
                  src={itemImgUrl} 
                  alt={itemName} 
                  style={{ maxWidth: '180px', maxHeight: '180px', display: 'block', margin: '0 auto' }} 
                />
              </div>
              
              <h3 style={{ fontSize: '16px', fontWeight: '800', margin: '0 0 18px 0', color: '#16200D' }}>
                {itemName}
              </h3>
              
              {/* Gold star rating buttons */}
              <div style={{ margin: '0 auto 12px auto', textAlign: 'center' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <a 
                    key={star} 
                    href={`${baseUrl}/${locale}/product/${item.slug || 'unknown'}?review=open&rating=${star}`}
                    style={{ 
                      textDecoration: 'none', 
                      display: 'inline-block', 
                      margin: '0 5px', 
                      fontSize: '36px', 
                      color: '#C9A875', 
                      lineHeight: '1' 
                    }}
                  >
                    ★
                  </a>
                ))}
              </div>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                maxWidth: '280px', 
                margin: '8px auto 0 auto', 
                fontSize: '12px', 
                fontWeight: '700', 
                color: '#778266' 
              }}>
                <span>{dislikeText}</span>
                <span style={{ color: '#4A5D23' }}>{loveText}</span>
              </div>
              
              <div style={{ maxWidth: '280px', margin: '24px auto 0 auto', borderBottom: '1px solid #EFEAE1' }} />
            </div>
          );
        })}
        
      </div>
    </BaseEmailLayout>
  );
};
