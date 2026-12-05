/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';

interface AwbEmailTemplateProps {
  orderId: string;
  customerName: string;
  trackingNumber: string;
  courier: 'sameday' | 'packeta';
  locale: 'ro' | 'en';
  baseUrl?: string;
  userEmail?: string;
  templateData?: {
    heading_ro: string;
    heading_en: string;
    body_ro: string;
    body_en: string;
    cta_ro: string;
    cta_en: string;
  };
}

export const AwbEmailTemplate: React.FC<Readonly<AwbEmailTemplateProps>> = ({
  orderId,
  customerName,
  trackingNumber,
  courier,
  locale = 'ro',
  baseUrl = "https://primeratop.ro",
  userEmail,
  templateData
}) => {
  const isEn = locale === 'en';
  
  const safeWelcome = (isEn ? "Hi, {{name}}!" : "Salut, {{name}}!").replace('{{name}}', customerName.split(' ')[0] || (isEn ? 'there' : 'dragă client'));
  
  const headingText = isEn ? templateData?.heading_en : templateData?.heading_ro;
  const bodyText = isEn ? templateData?.body_en : templateData?.body_ro;
  const ctaText = isEn ? templateData?.cta_en : templateData?.cta_ro;

  const safeHeading = headingText || (isEn ? "Your Order is on the Way!" : "Comanda ta a fost expediată!");
  const safeBody = bodyText || (isEn 
    ? "Great news! Your Primera Top order has been handed over to the courier and is now traveling to your doorstep." 
    : "Vești bune! Comanda ta Primera Top a fost predată curierului și se îndreaptă spre tine.");
  const safeCta = ctaText || (isEn ? "TRACK YOUR SHIPMENT" : "URMĂREȘTE LIVRAREA");

  const staticTranslations = isEn ? {
    status: "ORDER STATUS: SHIPPED",
    what_next: "Below is your courier tracking information. Click the button to view the real-time progress of your package.",
    courier_label: "Courier:"
  } : {
    status: "STATUS COMANDĂ: EXPEDIATĂ",
    what_next: "Mai jos găsești datele de expediere. Apasă pe buton pentru a vedea progresul coletului tău în timp real.",
    courier_label: "Curier:"
  };

  const trackingLink = courier === 'sameday' 
    ? `https://sameday.ro/awb-tracking/?awb=${trackingNumber}` 
    : `https://tracking.packeta.com/ro_RO/?id=${trackingNumber}`;

  const courierName = courier === 'sameday' ? 'Sameday Courier' : 'Packeta';

  return (
    <BaseEmailLayout locale={locale} baseUrl={baseUrl} userEmail={userEmail}>
      {/* ═══ Heading ═══ */}
      <div style={{ textAlign: 'center', padding: '45px 24px 20px 24px' }}>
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
          AWB: {trackingNumber}
        </div>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: '900', 
          marginBottom: '10px', 
          color: '#16200D',
          textTransform: 'uppercase', 
          lineHeight: '1.2' 
        }}>
          {safeHeading}
        </h1>
        <p style={{ fontSize: '17px', fontWeight: '700', color: '#4A5D23', marginBottom: '8px' }}>
          {safeWelcome}
        </p>
        <p style={{ color: '#556345', fontSize: '14px', maxWidth: '460px', margin: '0 auto', lineHeight: '1.6' }}>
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
          color: '#4A5D23',
          marginBottom: '16px',
          textTransform: 'uppercase'
        }}>
          {staticTranslations.status}
        </div>
        
        {/* Full Green Bar */}
        <div style={{ 
          height: '6px', 
          backgroundColor: '#4A5D23', 
          borderRadius: '3px', 
          width: '100%', 
          marginBottom: '22px'
        }} />

        <p style={{ fontSize: '13px', color: '#4A5538', margin: '0 0 18px 0', lineHeight: '1.6' }}>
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
          <p style={{ fontSize: '13px', color: '#656E56', margin: '0 0 4px 0' }}>
            {staticTranslations.courier_label} <strong style={{ color: '#16200D' }}>{courierName}</strong>
          </p>
          <p style={{ fontSize: '15px', color: '#4A5D23', margin: '0', fontWeight: '800', letterSpacing: '1px' }}>
            {trackingNumber}
          </p>
        </div>
        
        <a 
          href={trackingLink} 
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
      </div>
    </BaseEmailLayout>
  );
};
