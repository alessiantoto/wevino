/* eslint-disable @next/next/no-img-element */
import * as React from 'react';
import { Html, Head, Body, Preview } from '@react-email/components';
import { type EmailLocale, resolveEmailLocale } from '@/lib/email-i18n';
import { signScopedToken } from '@/lib/security';

interface BaseEmailLayoutProps {
  children: React.ReactNode;
  locale?: EmailLocale | (string & {});
  baseUrl?: string;
  userEmail?: string;
  previewText?: string;
}

const translations: Record<EmailLocale, {
  supportIntro: string;
  supportLinkText: string;
  supportPrefix: string;
  location: string;
  copyright: string;
  unsubscribe: string;
  tagline: string;
}> = {
  fr: {
    supportIntro: "Des questions concernant votre commande ou notre cave ?",
    supportLinkText: "jdeweghe@wevino.be",
    supportPrefix: "Écrivez-nous à ",
    location: "1770 LIEDEKERKE, BELGIQUE",
    copyright: "TOUS DROITS RÉSERVÉS",
    unsubscribe: "Se désinscrire des e-mails",
    tagline: "Grands Crus & Vins Fins · Est. 2007",
  },
  nl: {
    supportIntro: "Vragen over uw bestelling of onze wijnkelder?",
    supportLinkText: "jdeweghe@wevino.be",
    supportPrefix: "Schrijf ons gerust via ",
    location: "1770 LIEDEKERKE, BELGIË",
    copyright: "ALLE RECHTEN VOORBEHOUDEN",
    unsubscribe: "Uitschrijven voor e-mails",
    tagline: "Grands Crus & Fijne Wijnen · Est. 2007",
  },
  en: {
    supportIntro: "Have questions regarding your order or our cellar selection?",
    supportLinkText: "jdeweghe@wevino.be",
    supportPrefix: "Feel free to write to us at ",
    location: "1770 LIEDEKERKE, BELGIUM",
    copyright: "ALL RIGHTS RESERVED",
    unsubscribe: "Unsubscribe from emails",
    tagline: "Grands Crus & Fine Wines · Est. 2007",
  },
  de: {
    supportIntro: "Haben Sie Fragen zu Ihrer Bestellung oder unserer Weinauswahl?",
    supportLinkText: "jdeweghe@wevino.be",
    supportPrefix: "Schreiben Sie uns gerne an ",
    location: "1770 LIEDEKERKE, BELGIEN",
    copyright: "ALLE RECHTE VORBEHALTEN",
    unsubscribe: "Von E-Mails abmelden",
    tagline: "Grands Crus & Erlesene Weine · Est. 2007",
  },
};

export const BaseEmailLayout: React.FC<Readonly<BaseEmailLayoutProps>> = ({ 
  children, 
  locale = 'fr', 
  baseUrl = "https://www.wevino.be",
  userEmail,
  previewText
}) => {
  const resolvedLocale: EmailLocale = resolveEmailLocale(locale);
  const lang = translations[resolvedLocale];

  return (
    <Html lang={resolvedLocale}>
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
          
          {/* ═══ Luxury Header (Deep Burgundy + Gold Trim) ═══ */}
          <div style={{ 
            textAlign: 'center', 
            padding: '32px 20px 28px 20px', 
            backgroundColor: '#190D10',
            borderBottom: '2px solid #C8A253'
          }}>
            <a href={baseUrl || 'https://www.wevino.be'} style={{ textDecoration: 'none', display: 'inline-block' }}>
              <span style={{
                color: '#FAF6F0',
                fontSize: '28px',
                fontWeight: '800',
                letterSpacing: '6px',
                textTransform: 'uppercase',
                fontFamily: 'Georgia, serif',
              }}>
                WEVINO
              </span>
            </a>
            <div style={{
              color: '#C8A253',
              fontSize: '9px',
              letterSpacing: '2.5px',
              fontWeight: '700',
              textTransform: 'uppercase',
              marginTop: '10px'
            }}>
              {lang.tagline}
            </div>
          </div>

          {/* ═══ Main Content ═══ */}
          <div style={{ padding: '0', backgroundColor: '#FFFFFF' }}>
            {children}
          </div>

          {/* ════ Luxury Footer (Deep Burgundy + Gold Accent) ════ */}
          <div style={{ 
            textAlign: 'center', 
            padding: '48px 30px 40px 30px', 
            backgroundColor: '#190D10',
            color: '#D8CFC6',
            borderTop: '2px solid #C8A253'
          }}>
            <div style={{ margin: '0 auto 20px auto' }}>
              <span style={{
                color: '#FAF6F0',
                fontSize: '18px',
                fontWeight: '700',
                letterSpacing: '4px',
                textTransform: 'uppercase',
                fontFamily: 'Georgia, serif',
              }}>
                WEVINO
              </span>
            </div>

            <p style={{ 
              fontSize: '13px', 
              marginBottom: '6px', 
              lineHeight: '1.6', 
              color: '#EFE6D8' 
            }}>
              {lang.supportIntro}
            </p>
            <p style={{ 
              fontSize: '13px', 
              marginBottom: '28px', 
              lineHeight: '1.6', 
              color: '#EFE6D8' 
            }}>
              {lang.supportPrefix}
              <a 
                href="mailto:jdeweghe@wevino.be" 
                style={{ 
                  color: '#C8A253', 
                  fontWeight: '700', 
                  textDecoration: 'underline' 
                }}
              >
                {lang.supportLinkText}
              </a>
            </p>
            
            <div style={{ 
              height: '1px', 
              backgroundColor: 'rgba(200, 162, 83, 0.25)', 
              width: '80%', 
              margin: '0 auto 24px auto' 
            }} />

            <div style={{ 
              fontSize: '10px', 
              color: '#B5A89E', 
              letterSpacing: '1.5px', 
              textTransform: 'uppercase',
              lineHeight: '1.8'
            }}>
              WEVINO &bull; {lang.location}
              <br />
              &copy; {new Date().getFullYear()} WeVino. {lang.copyright}.
            </div>

            <div style={{ marginTop: '22px' }}>
              <a 
                href={`${baseUrl || 'https://www.wevino.be'}${resolvedLocale === 'fr' ? '' : `/${resolvedLocale}`}/politica-de-confidentialitate${userEmail ? `?email=${encodeURIComponent(userEmail.toLowerCase().trim())}&sig=${encodeURIComponent(signScopedToken('unsubscribe', userEmail.toLowerCase().trim()))}` : ''}`} 
                style={{ 
                  color: '#A99C92', 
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
