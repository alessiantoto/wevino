/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { Html, Head, Body, Preview } from '@react-email/components';

interface BaseEmailLayoutProps {
  children: React.ReactNode;
  locale: 'ro' | 'en';
  baseUrl?: string;
  userEmail?: string;
  previewText?: string;
}
const BRAND_LOGO_URL = "https://media.primeratop.ro/products/assets/logo_nou.png";

const translations = {
  ro: {
    supportIntro: "Ai întrebări despre comanda ta sau despre selecția noastră de uleiuri?",
    supportLinkText: "office@primeratop.ro",
    supportPrefix: "Scrie-ne cu drag la ",
    location: "ROMÂNIA // ANDALUCÍA ESPAÑA",
    copyright: "TOATE DREPTURILE REZERVATE",
    unsubscribe: "Dezabonare de la comunicări"
  },
  en: {
    supportIntro: "Have questions regarding your order or our olive oil collection?",
    supportLinkText: "office@primeratop.ro",
    supportPrefix: "Feel free to write to us at ",
    location: "ROMANIA // ANDALUCÍA SPAIN",
    copyright: "ALL RIGHTS RESERVED",
    unsubscribe: "Unsubscribe from emails"
  }
};

export const BaseEmailLayout: React.FC<Readonly<BaseEmailLayoutProps>> = ({ 
  children, 
  locale = 'ro', 
  baseUrl = "https://primeratop.ro",
  userEmail,
  previewText
}) => {
  const lang = locale === 'en' ? translations.en : translations.ro;

  return (
    <Html lang={locale}>
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <style>{`
          :root {
            color-scheme: light;
            supported-color-schemes: light;
          }
          body {
            margin: 0;
            padding: 0;
            background-color: #FAF8F5 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          }
          a {
            color: inherit;
          }
        `}</style>
      </Head>
      {previewText && <Preview>{previewText}</Preview>}
      <Body style={{
        backgroundColor: '#FAF8F5',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        margin: '0',
        padding: '24px 0',
        width: '100%',
        WebkitTextSizeAdjust: '100%',
        msTextSizeAdjust: '100%',
      } as React.CSSProperties}>
        <div style={{
          maxWidth: '600px',
          margin: '0 auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          border: '1px solid #EFEAE1'
        }}>
          
          {/* ═══ Luxury Header (Deep Olive + Gold Trim) ═══ */}
          <div style={{ 
            textAlign: 'center', 
            padding: '32px 20px 28px 20px', 
            backgroundColor: '#16200D',
            borderBottom: '2px solid #C9A875'
          }}>
            <a href={baseUrl || 'https://primeratop.ro'} style={{ textDecoration: 'none', display: 'inline-block' }}>
              <img 
                src={BRAND_LOGO_URL}
                alt="Primera Top"
                width="82"
                style={{ 
                  display: 'block', 
                  margin: '0 auto',
                  width: '82px',
                  height: 'auto',
                  border: '0'
                }} 
              />
            </a>
            <div style={{
              color: '#C9A875',
              fontSize: '9px',
              letterSpacing: '2.5px',
              fontWeight: '700',
              textTransform: 'uppercase',
              marginTop: '10px'
            }}>
              Aceite de Oliva Virgen Extra
            </div>
          </div>

          {/* ═══ Main Content ═══ */}
          <div style={{ padding: '0', backgroundColor: '#FFFFFF' }}>
            {children}
          </div>

          {/* ════ Luxury Footer (Deep Olive + Gold Accent) ════ */}
          <div style={{ 
            textAlign: 'center', 
            padding: '48px 30px 40px 30px', 
            backgroundColor: '#16200D',
            color: '#B5BAA8',
            borderTop: '2px solid #C9A875'
          }}>
            <div style={{ margin: '0 auto 20px auto' }}>
              <img 
                src={BRAND_LOGO_URL}
                alt="Primera Top"
                width="54"
                style={{ 
                  display: 'block', 
                  margin: '0 auto',
                  width: '54px',
                  height: 'auto',
                  opacity: 0.9,
                  border: '0'
                }} 
              />
            </div>

            <p style={{ 
              fontSize: '13px', 
              marginBottom: '6px', 
              lineHeight: '1.6', 
              color: '#D4D8C8' 
            }}>
              {lang.supportIntro}
            </p>
            <p style={{ 
              fontSize: '13px', 
              marginBottom: '28px', 
              lineHeight: '1.6', 
              color: '#D4D8C8' 
            }}>
              {lang.supportPrefix}
              <a 
                href="mailto:office@primeratop.ro" 
                style={{ 
                  color: '#C9A875', 
                  fontWeight: '700', 
                  textDecoration: 'underline' 
                }}
              >
                {lang.supportLinkText}
              </a>
            </p>
            
            <div style={{ 
              height: '1px', 
              backgroundColor: 'rgba(201, 168, 117, 0.25)', 
              width: '80%', 
              margin: '0 auto 24px auto' 
            }} />

            <div style={{ 
              fontSize: '10px', 
              color: '#8A917B', 
              letterSpacing: '1.5px', 
              textTransform: 'uppercase',
              lineHeight: '1.8'
            }}>
              PRIMERA TOP S.R.L. &bull; {lang.location}
              <br />
              &copy; {new Date().getFullYear()} Primera Top. {lang.copyright}.
            </div>

            <div style={{ marginTop: '22px' }}>
              <a 
                href={`${baseUrl || 'https://primeratop.ro'}/${locale}/dezabonare${userEmail ? `?email=${encodeURIComponent(userEmail)}` : ''}`} 
                style={{ 
                  color: '#7D846E', 
                  textDecoration: 'underline', 
                  fontSize: '11px' 
                }}
              >
                {lang.unsubscribe}
              </a>
            </div>
          </div>

        </div>
      </Body>
    </Html>
  );
};
