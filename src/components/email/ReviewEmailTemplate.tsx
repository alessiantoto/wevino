/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import { type EmailLocale, resolveEmailLocale, templateText, localizedName } from '@/lib/email-i18n';

interface ReviewCopy {
  hello: string;
  body: string;
  dislike: string;
  love: string;
}

const COPY: Record<EmailLocale, ReviewCopy> = {
  fr: {
    hello: "Bonjour",
    body: "Nous serions ravis de connaître vos impressions sur notre sélection de vins. Votre avis aide d'autres amateurs à découvrir de belles cuvées et ne prend que quelques secondes.",
    dislike: "Déçu",
    love: "Exceptionnel !",
  },
  nl: {
    hello: "Hallo",
    body: "Wij horen graag wat u van onze wijnselectie vond. Uw mening helpt andere liefhebbers mooie cuvées te ontdekken en kost slechts enkele seconden.",
    dislike: "Teleurgesteld",
    love: "Uitzonderlijk!",
  },
  en: {
    hello: "Hello",
    body: "We would love to hear what you thought of our wine selection. Your tasting notes help fellow wine lovers discover great cuvées and only take a few seconds.",
    dislike: "Disappointed",
    love: "Exceptional!",
  },
  de: {
    hello: "Guten Tag",
    body: "Wir würden uns freuen zu erfahren, wie Ihnen unsere Weinauswahl gefallen hat. Ihre Bewertung hilft anderen Weinliebhabern, großartige Cuvées zu entdecken, und dauert nur wenige Sekunden.",
    dislike: "Enttäuscht",
    love: "Außergewöhnlich!",
  },
};

interface ReviewEmailTemplateProps {
  orderId: string;
  customerName: string;
  items: any[];
  locale?: 'fr' | 'nl' | 'en' | 'de' | (string & {});
  templateData?: {
    [key: string]: any;
  };
  baseUrl?: string;
  userEmail?: string;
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

export const ReviewEmailTemplate: React.FC<Readonly<ReviewEmailTemplateProps>> = ({
  orderId,
  customerName,
  items,
  locale = 'fr',
  templateData,
  baseUrl = "https://www.wevino.be",
  userEmail
}) => {
  const resolvedLocale: EmailLocale = resolveEmailLocale(locale);
  const c = COPY[resolvedLocale];

  const welcomeText = c.hello;
  const bodyText = templateText(templateData, 'body', resolvedLocale);
  const ctaText = templateText(templateData, 'cta', resolvedLocale);
  
  const safeBody = bodyText || c.body;
  const dislikeText = ctaText ? ctaText.split('|')[0]?.trim() || c.dislike : c.dislike;
  const loveText = ctaText ? ctaText.split('|')[1]?.trim() || c.love : c.love;

  return (
    <BaseEmailLayout locale={resolvedLocale} baseUrl={baseUrl} userEmail={userEmail}>
      <div style={{ padding: '42px 24px', maxWidth: '600px', margin: '0 auto', backgroundColor: '#ffffff' }}>
        
        <p style={{ fontSize: '18px', fontWeight: '800', color: '#190D10', margin: '0 0 12px 0' }}>
          {welcomeText} {customerName.split(' ')[0] || customerName},
        </p>
        <p style={{ fontSize: '14px', color: '#5E1724', lineHeight: '1.6', margin: '0 0 40px 0' }}>
          {safeBody}
        </p>

        {items.map((item, index) => {
          const itemImgUrl = safeImageUrl(item.image, baseUrl);
          const itemName = typeof item.name === 'object' && item.name !== null 
            ? localizedName(item.name, resolvedLocale, 'WeVino') 
            : (item.name || 'WeVino');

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
              
              <h3 style={{ fontSize: '16px', fontWeight: '800', margin: '0 0 18px 0', color: '#190D10' }}>
                {itemName}
              </h3>
              
              {/* Gold star rating buttons */}
              <div style={{ margin: '0 auto 12px auto', textAlign: 'center' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <a 
                    key={star} 
                    href={`${baseUrl}${resolvedLocale === 'fr' ? '' : `/${resolvedLocale}`}/product/${item.slug || ''}`}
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
                color: '#6B5E60' 
              }}>
                <span>{dislikeText}</span>
                <span style={{ color: '#5E1724' }}>{loveText}</span>
              </div>
              
              <div style={{ maxWidth: '280px', margin: '24px auto 0 auto', borderBottom: '1px solid #EFEAE1' }} />
            </div>
          );
        })}
        
      </div>
    </BaseEmailLayout>
  );
};
