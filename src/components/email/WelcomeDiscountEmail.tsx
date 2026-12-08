import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import { type EmailLocale, resolveEmailLocale, templateText } from '@/lib/email-i18n';

interface WelcomeCopy {
  welcome: (name: string) => string;
  reviewWelcome: (name: string) => string;
  welcomeBody: (value: number) => string;
  welcomeBodyPlain: string;
  reviewBody: (value: number) => string;
  cta: string;
  welcomeCodeTitle: string;
  reviewCodeTitle: string;
  codeDesc: (value: number) => string;
  pdfTitle: string;
  pdfDesc: string;
  pdfButton: string;
}

const COPY: Record<EmailLocale, WelcomeCopy> = {
  fr: {
    welcome: (n) => `Bienvenue chez WeVino, ${n} !`,
    reviewWelcome: (n) => `Merci pour votre avis, ${n} !`,
    welcomeBody: (v) => `Nous sommes ravis de vous accueillir chez WeVino. Découvrez notre carte des vins complète et profitez de ${v} % de remise sur votre première commande.`,
    welcomeBodyPlain: "Nous sommes ravis de vous accueillir chez WeVino. Découvrez notre carte des vins complète.",
    reviewBody: (v) => `En guise de remerciement, nous vous offrons un code de remise de ${v} % pour votre prochaine commande.`,
    cta: "DÉCOUVRIR LA CAVE",
    welcomeCodeTitle: "VOTRE CODE DE BIENVENUE",
    reviewCodeTitle: "VOTRE CODE PROMOTIONNEL",
    codeDesc: (v) => `Utilisez ce code lors de la validation pour bénéficier de ${v} % de remise.`,
    pdfTitle: "La Carte des Vins WeVino (PDF)",
    pdfDesc: "Parcourez nos Grands Crus, millésimes à maturité et domaines d'exception conservés dans notre cave à Liedekerke.",
    pdfButton: "Télécharger la carte (PDF) ↓",
  },
  nl: {
    welcome: (n) => `Welkom bij WeVino, ${n}!`,
    reviewWelcome: (n) => `Bedankt voor uw beoordeling, ${n}!`,
    welcomeBody: (v) => `Wij verwelkomen u graag bij WeVino. Ontdek onze volledige wijnkaart en geniet van ${v}% korting op uw eerste bestelling.`,
    welcomeBodyPlain: "Wij verwelkomen u graag bij WeVino. Ontdek onze volledige wijnkaart.",
    reviewBody: (v) => `Als dank bieden wij u een kortingscode van ${v}% aan voor uw volgende bestelling.`,
    cta: "ONTDEK DE KELDER",
    welcomeCodeTitle: "UW WELKOMSTCODE",
    reviewCodeTitle: "UW KORTINGSCODE",
    codeDesc: (v) => `Gebruik deze code bij het afrekenen en ontvang ${v}% korting.`,
    pdfTitle: "De WeVino-wijnkaart (PDF)",
    pdfDesc: "Bekijk onze Grands Crus, rijpe jaargangen en uitzonderlijke domeinen uit onze kelder in Liedekerke.",
    pdfButton: "Wijnkaart downloaden (PDF) ↓",
  },
  en: {
    welcome: (n) => `Welcome to WeVino, ${n}!`,
    reviewWelcome: (n) => `Thank you for your review, ${n}!`,
    welcomeBody: (v) => `We are delighted to welcome you to WeVino. Browse our complete wine list and enjoy ${v}% off your first order.`,
    welcomeBodyPlain: "We are delighted to welcome you to WeVino. Browse our complete wine list.",
    reviewBody: (v) => `As a token of our appreciation, we are offering you a ${v}% discount on your next order.`,
    cta: "EXPLORE THE CELLAR",
    welcomeCodeTitle: "YOUR WELCOME CODE",
    reviewCodeTitle: "YOUR DISCOUNT CODE",
    codeDesc: (v) => `Use this code at checkout to receive ${v}% off your order.`,
    pdfTitle: "The WeVino Wine List (PDF)",
    pdfDesc: "Explore our Grands Crus, mature vintages and exceptional estates stored in our Liedekerke cellar.",
    pdfButton: "Download wine list (PDF) ↓",
  },
  de: {
    welcome: (n) => `Willkommen bei WeVino, ${n}!`,
    reviewWelcome: (n) => `Vielen Dank für Ihre Bewertung, ${n}!`,
    welcomeBody: (v) => `Wir freuen uns, Sie bei WeVino willkommen zu heißen. Entdecken Sie unsere komplette Weinkarte und sichern Sie sich ${v} % Rabatt auf Ihre erste Bestellung.`,
    welcomeBodyPlain: "Wir freuen uns, Sie bei WeVino willkommen zu heißen. Entdecken Sie unsere komplette Weinkarte.",
    reviewBody: (v) => `Als Dankeschön schenken wir Ihnen einen Rabattcode von ${v} % für Ihre nächste Bestellung.`,
    cta: "DEN KELLER ENTDECKEN",
    welcomeCodeTitle: "IHR WILLKOMMENSCODE",
    reviewCodeTitle: "IHR RABATTCODE",
    codeDesc: (v) => `Verwenden Sie diesen Code an der Kasse und erhalten Sie ${v} % Rabatt.`,
    pdfTitle: "Die WeVino-Weinkarte (PDF)",
    pdfDesc: "Entdecken Sie unsere Grands Crus, gereifte Jahrgänge und außergewöhnliche Weingüter aus unserem Keller in Liedekerke.",
    pdfButton: "Weinkarte herunterladen (PDF) ↓",
  },
};

interface WelcomeDiscountEmailProps {
  customerName: string;
  locale?: 'fr' | 'nl' | 'en' | 'de' | (string & {});
  templateData?: {
    [key: string]: any;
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
  locale = 'fr',
  templateData,
  userEmail,
  baseUrl = "https://www.wevino.be",
  couponCode = "",
  couponValue = 0,
  pdfUrl = "/api/wine-list",
  isReview = false
}) => {
  const resolvedLocale: EmailLocale = resolveEmailLocale(locale);
  const c = COPY[resolvedLocale];
  const welcomeText = templateText(templateData, 'heading', resolvedLocale);
  const bodyText = templateText(templateData, 'body', resolvedLocale);
  const ctaText = templateText(templateData, 'cta', resolvedLocale);
  
  const defaultWelcome = isReview
    ? c.reviewWelcome(customerName)
    : c.welcome(customerName);
    
  const defaultBody = isReview
    ? c.reviewBody(couponValue)
    : (couponCode ? c.welcomeBody(couponValue) : c.welcomeBodyPlain);

  const safeWelcome = welcomeText || defaultWelcome;
  let safeBody = bodyText || defaultBody;
  
  if (bodyText) {
    safeBody = bodyText
      .replace(/{{coupon_value}}/g, String(couponValue))
      .replace(/{{coupon_code}}/g, couponCode);
  }
  const safeCta = ctaText || c.cta;
  const discountTitle = isReview ? c.reviewCodeTitle : c.welcomeCodeTitle;
  const discountDesc = c.codeDesc(couponValue);

  const downloadLink = pdfUrl.startsWith('http') ? pdfUrl : `${baseUrl}${pdfUrl}`;

  return (
    <BaseEmailLayout locale={resolvedLocale} baseUrl={baseUrl} userEmail={userEmail}>
      {/* ═══ Content ═══ */}
      <div style={{ padding: '40px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '900', color: '#190D10', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.5px' }}>
          {safeWelcome}
        </h2>
        <p style={{ fontSize: '15px', color: '#4A3D40', lineHeight: '1.6', marginBottom: '35px', maxWidth: '480px', margin: '0 auto 35px' }}>
          {safeBody}
        </p>

        {/* ═══ PDF Wine List Download Box ═══ */}
        {pdfUrl && (
          <div style={{ 
            backgroundColor: '#FAF6F0', 
            border: '2px solid #C8A253', 
            borderRadius: '16px', 
            padding: '30px 24px',
            marginBottom: '35px',
            textAlign: 'center'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#190D10', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {c.pdfTitle}
            </h3>
            <p style={{ fontSize: '13px', color: '#666', lineHeight: '1.5', margin: '0 auto 20px auto', maxWidth: '420px' }}>
              {c.pdfDesc}
            </p>
            <a href={downloadLink} target="_blank" rel="noopener noreferrer" style={{
              display: 'inline-block',
              backgroundColor: '#5E1724',
              color: '#ffffff',
              padding: '14px 36px',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: '900',
              fontSize: '12px',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}>
              {c.pdfButton}
            </a>
          </div>
        )}

        {/* ═══ Discount Box ═══ */}
        <div style={{ 
          backgroundColor: '#ffffff', 
          border: '2px dashed #5E1724', 
          borderRadius: '16px', 
          padding: '35px 24px',
          marginBottom: '40px'
        }}>
        {couponCode && (<>
          <p style={{ fontSize: '11px', fontWeight: '900', letterSpacing: '2px', color: '#8A6928', marginBottom: '12px', textTransform: 'uppercase' }}>
            {discountTitle}
          </p>
          <div style={{ 
            fontSize: '40px', 
            fontWeight: '900', 
            color: '#190D10', 
            margin: '0 0 12px 0', 
            letterSpacing: '5px',
            backgroundColor: '#FAF6F0',
            padding: '12px',
            borderRadius: '12px',
            display: 'inline-block',
            border: '1px solid #E2D8C5'
          }}>
            {couponCode}
          </div>
          <p style={{ fontSize: '13px', color: '#666', margin: '0 0 25px 0' }}>
            {discountDesc}
          </p>
        </>)}
          
          <a href={`${baseUrl}/${resolvedLocale}/shop`} style={{
            display: 'inline-block',
            backgroundColor: '#190D10',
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
