import * as React from 'react';
import { BaseEmailLayout } from './BaseEmailLayout';
import {
  Section,
  Text,
  Link,
  Heading,
} from '@react-email/components';
import { type EmailLocale, resolveEmailLocale } from '@/lib/email-i18n';

interface AffiliateApprovalEmailProps {
  name: string;
  code: string;
  locale?: 'fr' | 'nl' | 'en' | 'de' | (string & {});
  loginUrl: string;
  commission?: number;
  isUpdate?: boolean;
}

interface AffiliateCopy {
  previewApproved: string;
  previewUpdated: string;
  headingApproved: string;
  headingUpdated: string;
  greeting: (name: string) => string;
  bodyApproved: string;
  bodyUpdated: string;
  commission: (value: number) => string;
  dashboard: string;
  button: string;
}

const COPY: Record<EmailLocale, AffiliateCopy> = {
  fr: {
    previewApproved: 'Votre demande de partenariat WeVino a été approuvée !',
    previewUpdated: 'Votre profil partenaire WeVino a été mis à jour !',
    headingApproved: 'Bienvenue chez WeVino !',
    headingUpdated: 'Mise à jour du profil',
    greeting: (n) => `Bonjour ${n},`,
    bodyApproved: 'Nous sommes ravis de vous annoncer que votre demande de partenariat WeVino a été approuvée ! Voici votre code unique à partager :',
    bodyUpdated: 'Vos informations partenaire ont été mises à jour par notre équipe. Voici votre nouveau code promotionnel à partager avec votre communauté :',
    commission: (v) => `Votre commission actuelle : ${v} %`,
    dashboard: 'Nous avons préparé un tableau de bord dédié pour suivre vos ventes et commissions en temps réel. Connectez-vous simplement avec cette adresse e-mail et votre code ci-dessus.',
    button: 'Accéder à votre tableau de bord',
  },
  nl: {
    previewApproved: 'Uw WeVino-partneraanvraag is goedgekeurd!',
    previewUpdated: 'Uw WeVino-partnerprofiel is bijgewerkt!',
    headingApproved: 'Welkom bij WeVino!',
    headingUpdated: 'Profiel bijgewerkt',
    greeting: (n) => `Beste ${n},`,
    bodyApproved: 'Met veel plezier laten wij u weten dat uw WeVino-partneraanvraag is goedgekeurd! Hieronder vindt u uw unieke code om te delen:',
    bodyUpdated: 'Uw partnergegevens zijn door ons team bijgewerkt. Hieronder vindt u uw nieuwe kortingscode om met uw community te delen:',
    commission: (v) => `Uw huidige commissie: ${v}%`,
    dashboard: 'Wij hebben een speciaal dashboard klaargezet waarin u uw verkopen en commissies in real time volgt. Meld u eenvoudig aan met dit e-mailadres en uw code hierboven.',
    button: 'Naar uw dashboard',
  },
  en: {
    previewApproved: 'Your WeVino partner application has been approved!',
    previewUpdated: 'Your WeVino partner profile has been updated!',
    headingApproved: 'Welcome to WeVino!',
    headingUpdated: 'Profile updated',
    greeting: (n) => `Hello ${n},`,
    bodyApproved: 'We are delighted to let you know that your WeVino partner application has been approved! Below is your unique code to share:',
    bodyUpdated: 'Your partner details have been updated by our team. Below is your new promo code to share with your community:',
    commission: (v) => `Your current commission: ${v}%`,
    dashboard: 'We have set up a dedicated dashboard where you can follow your sales and commissions in real time. Simply sign in with this email address and your code above.',
    button: 'Open your dashboard',
  },
  de: {
    previewApproved: 'Ihre WeVino-Partneranfrage wurde genehmigt!',
    previewUpdated: 'Ihr WeVino-Partnerprofil wurde aktualisiert!',
    headingApproved: 'Willkommen bei WeVino!',
    headingUpdated: 'Profil aktualisiert',
    greeting: (n) => `Guten Tag ${n},`,
    bodyApproved: 'Wir freuen uns, Ihnen mitzuteilen, dass Ihre WeVino-Partneranfrage genehmigt wurde! Hier ist Ihr persönlicher Code zum Teilen:',
    bodyUpdated: 'Ihre Partnerdaten wurden von unserem Team aktualisiert. Hier ist Ihr neuer Aktionscode, den Sie mit Ihrer Community teilen können:',
    commission: (v) => `Ihre aktuelle Provision: ${v} %`,
    dashboard: 'Wir haben ein eigenes Dashboard eingerichtet, in dem Sie Ihre Verkäufe und Provisionen in Echtzeit verfolgen. Melden Sie sich einfach mit dieser E-Mail-Adresse und Ihrem Code oben an.',
    button: 'Zum Dashboard',
  },
};

export const AffiliateApprovalEmail = ({
  name,
  code,
  locale = 'fr',
  loginUrl,
  commission = 10,
  isUpdate = false,
}: AffiliateApprovalEmailProps) => {
  const resolvedLocale = resolveEmailLocale(locale);
  const c = COPY[resolvedLocale];

  const previewText = isUpdate ? c.previewUpdated : c.previewApproved;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.wevino.be';

  return (
    <BaseEmailLayout locale={resolvedLocale} baseUrl={baseUrl} previewText={previewText}>
      {/* Main Content */}
      <Section style={content}>
        <Heading style={heading}>
          {isUpdate ? c.headingUpdated : c.headingApproved}
        </Heading>

        <Text style={paragraph}>
          {c.greeting(name)}
        </Text>

        <Text style={paragraph}>
          {isUpdate ? c.bodyUpdated : c.bodyApproved}
        </Text>

        <Section style={codeBox}>
          <Text style={codeText}>{code}</Text>
        </Section>
        
        <Text style={{...paragraph, fontWeight: 'bold', color: '#000000'}}>
          {c.commission(commission)}
        </Text>

        <Text style={paragraph}>
          {c.dashboard}
        </Text>

        <Section style={buttonContainer}>
          <Link href={loginUrl} style={button}>
            {c.button}
          </Link>
        </Section>
      </Section>
    </BaseEmailLayout>
  );
};

// Styles
const content = {
  padding: '40px 20px',
};

const heading = {
  fontSize: '24px',
  letterSpacing: '-0.5px',
  lineHeight: '1.3',
  fontWeight: '800',
  color: '#000000',
  padding: '17px 0 0',
  textTransform: 'uppercase' as const,
  fontStyle: 'italic',
};

const paragraph = {
  margin: '0 0 15px',
  fontSize: '15px',
  lineHeight: '1.5',
  color: '#3c3f44',
};

const codeBox = {
  background: '#f4f4f5',
  borderRadius: '12px',
  padding: '24px',
  margin: '24px 0',
  textAlign: 'center' as const,
  border: '2px dashed #e4e4e7',
};

const codeText = {
  margin: '0',
  color: '#000000',
  fontSize: '32px',
  fontWeight: '900',
  letterSpacing: '6px',
  textTransform: 'uppercase' as const,
  fontFamily: 'monospace',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  backgroundColor: '#5E1724',
  borderRadius: '12px',
  color: '#000000',
  fontSize: '14px',
  fontWeight: '800',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  width: '100%',
  maxWidth: '280px',
  padding: '16px 24px',
  textTransform: 'uppercase' as const,
  letterSpacing: '1px',
};

export default AffiliateApprovalEmail;
