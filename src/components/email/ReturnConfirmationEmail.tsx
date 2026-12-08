/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import { type EmailLocale, resolveEmailLocale, templateText } from '@/lib/email-i18n';

interface ReturnCopy {
  greeting: string;
  heading: string;
  body: string;
  cta: string;
  detailsTitle: string;
  orderNumber: string;
}

const COPY: Record<EmailLocale, ReturnCopy> = {
  fr: {
    greeting: "Bonjour, {{name}} !",
    heading: "Demande de retour enregistrée",
    body: "Nous avons bien enregistré votre demande de retour. Notre équipe l'examine actuellement et vous contactera très prochainement avec les instructions d'expédition.",
    cta: "Voir les conditions de retour",
    detailsTitle: "Détails du retour",
    orderNumber: "Numéro de commande :",
  },
  nl: {
    greeting: "Hallo, {{name}}!",
    heading: "Retouraanvraag geregistreerd",
    body: "Wij hebben uw retouraanvraag goed ontvangen. Ons team bekijkt ze momenteel en neemt zeer binnenkort contact met u op met de verzendinstructies.",
    cta: "Retourvoorwaarden bekijken",
    detailsTitle: "Retourgegevens",
    orderNumber: "Bestelnummer:",
  },
  en: {
    greeting: "Hello, {{name}}!",
    heading: "Return request registered",
    body: "We have successfully registered your return request. Our team is reviewing it and will contact you shortly with the shipping instructions.",
    cta: "View return policy",
    detailsTitle: "Return details",
    orderNumber: "Order number:",
  },
  de: {
    greeting: "Guten Tag, {{name}}!",
    heading: "Rücksendeanfrage registriert",
    body: "Wir haben Ihre Rücksendeanfrage erfolgreich erfasst. Unser Team prüft sie derzeit und meldet sich in Kürze mit den Versandanweisungen bei Ihnen.",
    cta: "Rückgabebedingungen ansehen",
    detailsTitle: "Details zur Rücksendung",
    orderNumber: "Bestellnummer:",
  },
};

interface ReturnConfirmationEmailProps {
  orderId: string;
  customerName: string;
  locale?: 'fr' | 'nl' | 'en' | 'de' | (string & {});
  baseUrl?: string;
  userEmail?: string;
  templateData?: {
    [key: string]: any;
  };
}

export const ReturnConfirmationEmail: React.FC<Readonly<ReturnConfirmationEmailProps>> = ({
  orderId,
  customerName,
  locale = 'fr',
  baseUrl = "https://www.wevino.be",
  userEmail,
  templateData
}) => {
  const resolvedLocale: EmailLocale = resolveEmailLocale(locale);
  const c = COPY[resolvedLocale];

  const safeWelcome = c.greeting.replace('{{name}}', customerName.split(' ')[0] || '');

  const headingText = templateText(templateData, 'heading', resolvedLocale);
  const bodyText = templateText(templateData, 'body', resolvedLocale);
  const ctaText = templateText(templateData, 'cta', resolvedLocale);

  const safeHeading = headingText || c.heading;
  const safeBody = bodyText || c.body;
  const safeCta = ctaText || c.cta;

  const policyLink = `${baseUrl}/${resolvedLocale}/politica-de-retur`;

  return (
    <BaseEmailLayout locale={resolvedLocale} baseUrl={baseUrl} userEmail={userEmail}>
      {/* ═══ Heading ═══ */}
      <div style={{ textAlign: 'center', marginBottom: '35px', padding: '50px 20px 20px 20px' }}>
        <h2 style={{ fontSize: '32px', fontWeight: '900', marginBottom: '12px', textTransform: 'uppercase', lineHeight: '1.1' }}>{safeHeading}</h2>
        <p style={{ fontSize: '18px', fontWeight: '800', marginBottom: '8px' }}>{safeWelcome}</p>
        <p style={{ color: '#666', fontSize: '15px', maxWidth: '450px', margin: '0 auto', lineHeight: '1.6' }}>{safeBody}</p>
      </div>

      {/* ═══ Box ═══ */}
      <div style={{ 
        backgroundColor: '#190D10', 
        borderRadius: '12px', 
        padding: '40px 30px', 
        margin: '0 20px 40px 20px',
        textAlign: 'center',
        color: '#fff'
      }}>
        <div style={{ 
          fontSize: '11px', 
          fontWeight: '900', 
          letterSpacing: '2px', 
          color: '#C8A253',
          marginBottom: '15px',
          textTransform: 'uppercase'
        }}>{c.detailsTitle}</div>
        
        <div style={{ 
          height: '3px', 
          backgroundColor: '#333', 
          borderRadius: '2px', 
          width: '100%', 
          marginBottom: '25px',
          position: 'relative'
        }}>
          <div style={{ 
            position: 'absolute', 
            top: '0', 
            left: '0', 
            width: '100%', 
            height: '100%', 
            backgroundColor: '#5E1724', 
            borderRadius: '2px' 
          }}></div>
        </div>

        <p style={{ fontSize: '15px', color: '#fff', margin: '0 0 25px 0', fontWeight: 'bold' }}>
          {c.orderNumber} <span style={{ color: '#C8A253' }}>{orderId}</span>
        </p>
        
        <a href={policyLink} style={{
          display: 'inline-block',
          backgroundColor: '#5E1724',
          color: '#fff',
          padding: '16px 30px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: '900',
          fontSize: '13px',
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>{safeCta}</a>
      </div>
    </BaseEmailLayout>
  );
};
