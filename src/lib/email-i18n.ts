/**
 * Shared i18n helpers for every transactional / marketing email.
 * WeVino emails are sent natively in French, Dutch, English and German.
 */

export type EmailLocale = 'fr' | 'nl' | 'en' | 'de';

export const EMAIL_LOCALES: readonly EmailLocale[] = ['fr', 'nl', 'en', 'de'] as const;
export const DEFAULT_EMAIL_LOCALE: EmailLocale = 'fr';

/** Normalise any stored / incoming locale value to a supported email locale. */
export function resolveEmailLocale(value: unknown): EmailLocale {
  if (typeof value !== 'string') return DEFAULT_EMAIL_LOCALE;
  const short = value.trim().toLowerCase().slice(0, 2);
  return (EMAIL_LOCALES as readonly string[]).includes(short) ? (short as EmailLocale) : DEFAULT_EMAIL_LOCALE;
}

export type EmailTemplateField = 'subject' | 'heading' | 'body' | 'cta';

/**
 * Read an editable (admin-managed) template value for the exact locale.
 * Returns undefined when empty so that each component can fall back to its
 * own natively written copy for that language (never to another language).
 */
export function templateText(
  template: Record<string, any> | null | undefined,
  field: EmailTemplateField,
  locale: EmailLocale,
): string | undefined {
  if (!template) return undefined;
  const raw = template[`${field}_${locale}`];
  return typeof raw === 'string' && raw.trim() ? raw : undefined;
}

/** Pick a localized value from a map with a safe fallback chain (locale → fr → en). */
export function pickLocalized<T>(map: Partial<Record<EmailLocale, T>>, locale: EmailLocale): T {
  return (map[locale] ?? map.fr ?? map.en) as T;
}

/** Localised product/variant name coming from catalog JSON ({fr,nl,en,de} or plain string). */
export function localizedName(value: unknown, locale: EmailLocale, fallback = 'WeVino'): string {
  if (typeof value === 'string') return value || fallback;
  if (value && typeof value === 'object') {
    const map = value as Record<string, unknown>;
    const candidate = map[locale] ?? map.fr ?? map.en ?? Object.values(map)[0];
    if (typeof candidate === 'string' && candidate) return candidate;
  }
  return fallback;
}

/** BCP-47 tag used for date/number formatting per locale (Belgian conventions). */
export const EMAIL_INTL_TAG: Record<EmailLocale, string> = {
  fr: 'fr-BE',
  nl: 'nl-BE',
  en: 'en-GB',
  de: 'de-DE',
};

/**
 * Public carrier tracking URL (DPD is WeVino's default carrier, bpost supported).
 */
export function buildTrackingUrl(courier: string | undefined, trackingNumber: string, locale: EmailLocale): string {
  const code = encodeURIComponent(trackingNumber);
  if ((courier || '').toLowerCase() === 'bpost') {
    return `https://track.bpost.cloud/btr/web/#/search?itemCode=${code}&lang=${locale}`;
  }
  const dpdLocale: Record<EmailLocale, string> = { fr: 'fr_BE', nl: 'nl_BE', en: 'en_BE', de: 'de_DE' };
  return `https://tracking.dpd.de/status/${dpdLocale[locale]}/parcel/${code}`;
}

type SubjectFn<A extends unknown[]> = Record<EmailLocale, (...args: A) => string>;

/** Default (built-in) email subjects, used when the admin template has no subject for that language. */
export const EMAIL_SUBJECTS = {
  welcome: {
    fr: (v: number) => `Votre cadeau de bienvenue WeVino : ${v} % de remise`,
    nl: (v: number) => `Uw welkomstgeschenk van WeVino: ${v}% korting`,
    en: (v: number) => `Your WeVino welcome gift: ${v}% off`,
    de: (v: number) => `Ihr WeVino-Willkommensgeschenk: ${v} % Rabatt`,
  } as SubjectFn<[number]>,
  welcomePlain: {
    fr: () => 'Bienvenue chez WeVino !',
    nl: () => 'Welkom bij WeVino!',
    en: () => 'Welcome to WeVino!',
    de: () => 'Willkommen bei WeVino!',
  } as SubjectFn<[]>,
  reviewDiscount: {
    fr: (v: number) => `Merci pour votre avis ! Voici votre remise de ${v} %`,
    nl: (v: number) => `Bedankt voor uw beoordeling! Hier is uw korting van ${v}%`,
    en: (v: number) => `Thank you for your review! Here is your ${v}% discount`,
    de: (v: number) => `Vielen Dank für Ihre Bewertung! Hier ist Ihr Rabatt von ${v} %`,
  } as SubjectFn<[number]>,
  orderConfirmation: {
    fr: (id: string) => `Votre commande WeVino n° ${id} est confirmée`,
    nl: (id: string) => `Uw WeVino-bestelling nr. ${id} is bevestigd`,
    en: (id: string) => `Your WeVino order #${id} is confirmed`,
    de: (id: string) => `Ihre WeVino-Bestellung Nr. ${id} ist bestätigt`,
  } as SubjectFn<[string]>,
  reviewRequest: {
    fr: () => 'Comment avez-vous apprécié vos vins WeVino ?',
    nl: () => 'Hoe heeft u van uw WeVino-wijnen genoten?',
    en: () => 'How did you enjoy your WeVino wines?',
    de: () => 'Wie haben Ihnen Ihre WeVino-Weine geschmeckt?',
  } as SubjectFn<[]>,
  shipped: {
    fr: (id: string) => `Votre commande WeVino n° ${id} a été expédiée !`,
    nl: (id: string) => `Uw WeVino-bestelling nr. ${id} is verzonden!`,
    en: (id: string) => `Your WeVino order #${id} has shipped!`,
    de: (id: string) => `Ihre WeVino-Bestellung Nr. ${id} wurde versandt!`,
  } as SubjectFn<[string]>,
  returnReceived: {
    fr: (id: string) => `Nous avons bien reçu votre demande de retour pour la commande ${id}`,
    nl: (id: string) => `Wij hebben uw retouraanvraag voor bestelling ${id} ontvangen`,
    en: (id: string) => `We received your return request for order ${id}`,
    de: (id: string) => `Wir haben Ihre Rücksendeanfrage für Bestellung ${id} erhalten`,
  } as SubjectFn<[string]>,
  affiliateApproved: {
    fr: () => 'Votre demande de partenariat WeVino est approuvée !',
    nl: () => 'Uw WeVino-partneraanvraag is goedgekeurd!',
    en: () => 'Your WeVino partner application is approved!',
    de: () => 'Ihre WeVino-Partneranfrage wurde genehmigt!',
  } as SubjectFn<[]>,
  affiliateUpdated: {
    fr: () => 'Mise à jour de votre profil partenaire WeVino',
    nl: () => 'Update van uw WeVino-partnerprofiel',
    en: () => 'Your WeVino partner profile has been updated',
    de: () => 'Aktualisierung Ihres WeVino-Partnerprofils',
  } as SubjectFn<[]>,
};

/** Localised word used in invoice attachment file names. */
export const INVOICE_FILE_WORD: Record<EmailLocale, string> = {
  fr: 'Facture',
  nl: 'Factuur',
  en: 'Invoice',
  de: 'Rechnung',
};

export type AbandonedTemplateId = 'abandoned_1h' | 'abandoned_24h' | 'abandoned_72h';

export const ABANDONED_SUBJECTS: Record<AbandonedTemplateId, Record<EmailLocale, string>> = {
  abandoned_1h: {
    fr: 'Vos bouteilles vous attendent chez WeVino',
    nl: 'Uw flessen wachten op u bij WeVino',
    en: 'Your bottles are waiting at WeVino',
    de: 'Ihre Flaschen warten bei WeVino auf Sie',
  },
  abandoned_24h: {
    fr: 'Votre sélection WeVino est toujours réservée',
    nl: 'Uw WeVino-selectie is nog steeds gereserveerd',
    en: 'Your WeVino selection is still reserved',
    de: 'Ihre WeVino-Auswahl ist weiterhin reserviert',
  },
  abandoned_72h: {
    fr: 'Dernier rappel pour votre sélection WeVino',
    nl: 'Laatste herinnering voor uw WeVino-selectie',
    en: 'Last reminder for your WeVino selection',
    de: 'Letzte Erinnerung an Ihre WeVino-Auswahl',
  },
};

/** Sample customer names used in admin previews / test sends (one per language). */
export const SAMPLE_CUSTOMER_NAME: Record<EmailLocale, string> = {
  fr: 'Jean Dupont',
  nl: 'Jan Peeters',
  en: 'John Smith',
  de: 'Hans Müller',
};
