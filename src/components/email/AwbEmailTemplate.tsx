/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import { type EmailLocale, resolveEmailLocale, templateText, buildTrackingUrl } from '@/lib/email-i18n';

interface AwbCopy {
  greeting: string;
  heading: string;
  body: string;
  cta: string;
  status: string;
  what_next: string;
  courier_label: string;
}

const COPY: Record<EmailLocale, AwbCopy> = {
  fr: {
    greeting: "Bonjour, {{name}} !",
    heading: "Votre commande est en route !",
    body: "Bonne nouvelle ! Votre sélection WeVino a été confiée à notre transporteur et quitte notre cave de Liedekerke.",
    cta: "SUIVRE MON COLIS",
    status: "STATUT DE LA COMMANDE : EXPÉDIÉE",
    what_next: "Retrouvez ci-dessous votre numéro de suivi. Cliquez sur le bouton pour suivre l'acheminement en temps réel.",
    courier_label: "Transporteur :",
  },
  nl: {
    greeting: "Hallo, {{name}}!",
    heading: "Uw bestelling is onderweg!",
    body: "Goed nieuws! Uw WeVino-selectie is aan onze vervoerder overhandigd en verlaat onze kelder in Liedekerke.",
    cta: "MIJN PAKKET VOLGEN",
    status: "BESTELSTATUS: VERZONDEN",
    what_next: "Hieronder vindt u uw trackingnummer. Klik op de knop om uw pakket in real time te volgen.",
    courier_label: "Vervoerder:",
  },
  en: {
    greeting: "Hello, {{name}}!",
    heading: "Your order is on its way!",
    body: "Great news! Your WeVino wine selection has been handed over to our carrier and is leaving our Liedekerke cellar.",
    cta: "TRACK MY PARCEL",
    status: "ORDER STATUS: SHIPPED",
    what_next: "Below is your tracking number. Click the button to follow your parcel in real time.",
    courier_label: "Carrier:",
  },
  de: {
    greeting: "Guten Tag, {{name}}!",
    heading: "Ihre Bestellung ist unterwegs!",
    body: "Gute Nachrichten! Ihre WeVino-Weinauswahl wurde an unseren Versanddienstleister übergeben und verlässt unseren Keller in Liedekerke.",
    cta: "SENDUNG VERFOLGEN",
    status: "BESTELLSTATUS: VERSANDT",
    what_next: "Unten finden Sie Ihre Sendungsnummer. Klicken Sie auf die Schaltfläche, um Ihr Paket in Echtzeit zu verfolgen.",
    courier_label: "Versanddienstleister:",
  },
};

interface AwbEmailTemplateProps {
  orderId: string;
  customerName: string;
  trackingNumber: string;
  courier: string;
  locale?: 'fr' | 'nl' | 'en' | 'de' | (string & {});
  baseUrl?: string;
  userEmail?: string;
  templateData?: {
    [key: string]: any;
  };
}

export const AwbEmailTemplate: React.FC<Readonly<AwbEmailTemplateProps>> = ({
  orderId,
  customerName,
  trackingNumber,
  courier,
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

  const staticTranslations = c;

  const trackingLink = buildTrackingUrl(courier, trackingNumber, resolvedLocale);

  const courierName = courier?.toLowerCase() === 'bpost' ? 'bpost' : 'DPD';

  return (
    <BaseEmailLayout locale={locale} baseUrl={baseUrl} userEmail={userEmail}>
      {/* ═══ Heading ═══ */}
      <div style={{ textAlign: 'center', padding: '45px 24px 20px 24px' }}>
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
          AWB: {trackingNumber}
        </div>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '900', 
          marginBottom: '10px', 
          color: '#190D10',
          textTransform: 'uppercase', 
          lineHeight: '1.2' 
        }}>
          {safeHeading}
        </h1>
        <p style={{ fontSize: '17px', fontWeight: '700', color: '#5E1724', marginBottom: '8px' }}>
          {safeWelcome}
        </p>
        <p style={{ color: '#5E1724', fontSize: '14px', maxWidth: '460px', margin: '0 auto', lineHeight: '1.6' }}>
          {safeBody}
        </p>
      </div>

      {/* ═══ Tracking Box (Luxury Cream + Olive) ═══ */}
      <div style={{ 
        backgroundColor: '#FAF8F5', 
        borderRadius: '14px', 
        padding: '32px 24px', 
        margin: '10px 24px 45px 24px',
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
        
        {/* Full Green Bar */}
        <div style={{ 
          height: '6px', 
          backgroundColor: '#5E1724', 
          borderRadius: '3px', 
          width: '100%', 
          marginBottom: '22px'
        }} />

        <p style={{ fontSize: '13px', color: '#3D0E17', margin: '0 0 18px 0', lineHeight: '1.6' }}>
          {staticTranslations.what_next}
        </p>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '10px',
          padding: '16px 20px',
          margin: '0 auto 24px auto',
          maxWidth: '380px',
          border: '1px solid #E5DFD3'
        }}>
          <p style={{ fontSize: '13px', color: '#6B5E60', margin: '0 0 4px 0' }}>
            {staticTranslations.courier_label} <strong style={{ color: '#190D10' }}>{courierName}</strong>
          </p>
          <p style={{ fontSize: '15px', color: '#5E1724', margin: '0', fontWeight: '800', letterSpacing: '1px' }}>
            {trackingNumber}
          </p>
        </div>
        
        <a 
          href={trackingLink} 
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
      </div>
    </BaseEmailLayout>
  );
};
