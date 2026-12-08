"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { LegalContent } from "@/components/legal/LegalContent";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { unsubscribeEmail } from "@/app/actions/unsubscribe";

const UNSUB_COPY = {
  fr: {
    done: "Désinscription confirmée : aucune communication marketing ne sera plus envoyée à",
    working: "Mise à jour de vos préférences e-mail...",
    error: "Lien de désinscription invalide ou expiré. Contactez-nous si besoin.",
  },
  nl: {
    done: "Uitschrijving bevestigd: u ontvangt geen marketingmails meer op",
    working: "Uw e-mailvoorkeuren worden bijgewerkt...",
    error: "Ongeldige of verlopen uitschrijflink. Neem gerust contact met ons op.",
  },
  en: {
    done: "Unsubscribe confirmed: no further marketing emails will be sent to",
    working: "Updating your email preferences...",
    error: "Invalid or expired unsubscribe link. Please contact us if needed.",
  },
  de: {
    done: "Abmeldung bestätigt: Es werden keine Marketing-E-Mails mehr gesendet an",
    working: "Ihre E-Mail-Einstellungen werden aktualisiert...",
    error: "Ungültiger oder abgelaufener Abmeldelink. Kontaktieren Sie uns bei Bedarf.",
  },
} as const;

function UnsubscribeNoticeBanner() {
  const locale = useLocale() as "fr" | "nl" | "en" | "de";
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email")?.trim() || "";
  const sigParam = searchParams.get("sig")?.trim() || "";
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");

  useEffect(() => {
    if (!emailParam || !emailParam.includes("@") || !sigParam) return;
    unsubscribeEmail(emailParam, sigParam)
      .then((res) => {
        if (res.success) setStatus("done");
        else setStatus("error");
      })
      .catch(() => setStatus("error"));
  }, [emailParam, sigParam]);

  if (!emailParam || !emailParam.includes("@") || !sigParam) return null;
  const copy = UNSUB_COPY[locale] || UNSUB_COPY.fr;

  return (
    <div
      className={`mb-6 rounded-2xl border px-4 py-3 text-sm font-semibold ${
        status === "error"
          ? "border-rose-200 bg-rose-50 text-rose-900"
          : "border-emerald-200 bg-emerald-50 text-emerald-900"
      }`}
    >
      {status === "done" ? `${copy.done} ${emailParam}.` : status === "error" ? copy.error : copy.working}
    </div>
  );
}

export default function PrivacyPolicyPage() {
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const biz = useWeVinoStore((s) => s.businessConfig);
  const title =
    lang === "nl"
      ? "Privacybeleid"
      : lang === "en"
      ? "Privacy Policy"
      : lang === "de"
      ? "Datenschutzerklärung"
      : "Politique de Confidentialité";

  const banner = (
    <Suspense fallback={null}>
      <UnsubscribeNoticeBanner />
    </Suspense>
  );

  if (lang === "nl") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        {banner}
        <h2>1. Verwerkingsverantwoordelijke</h2>
        <p>
          <strong>{biz.brandName}</strong> ({biz.founderName}), {biz.postalCode} {biz.city}, België ·{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>.
        </p>

        <h2>2. Verzamelde gegevens</h2>
        <p>
          Wij verwerken uitsluitend de gegevens die nodig zijn voor de opvolging van uw bestellingen, afhalingen in {biz.city} en DPD-verzendingen: naam, e-mailadres, telefoonnummer, leveradres en bestelhistoriek.
        </p>

        <h2>3. Bewaring & AVG / GDPR-rechten</h2>
        <p>
          Conform de Algemene Verordening Gegevensbescherming (AVG / GDPR) beschikt u over het recht op inzage, correctie en verwijdering door te schrijven naar{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>. Gegevens worden nooit verkocht aan derden.
        </p>
      </LegalContent>
    );
  }

  if (lang === "en") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        {banner}
        <h2>1. Data Controller</h2>
        <p>
          <strong>{biz.brandName}</strong> ({biz.founderName}), {biz.postalCode} {biz.city}, Belgium ·{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>.
        </p>

        <h2>2. Data Collected</h2>
        <p>
          We only process personal details strictly required to fulfill your orders, {biz.city} pickups and DPD deliveries: name, email address, phone number, delivery address and order history.
        </p>

        <h2>3. Retention & GDPR Rights</h2>
        <p>
          Under the European General Data Protection Regulation (GDPR), you have the right to access, rectify or delete your data by writing to{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>. No data is ever sold to third parties.
        </p>
      </LegalContent>
    );
  }

  if (lang === "de") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        {banner}
        <h2>1. Verantwortlicher</h2>
        <p>
          <strong>{biz.brandName}</strong> ({biz.founderName}), {biz.postalCode} {biz.city}, Belgien ·{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>.
        </p>

        <h2>2. Erhobene Daten</h2>
        <p>
          Wir verarbeiten ausschließlich die Daten, die für die Abwicklung Ihrer Bestellungen, Abholungen in {biz.city} und DPD-Sendungen erforderlich sind: Name, E-Mail-Adresse, Telefonnummer, Lieferadresse und Bestellhistorie.
        </p>

        <h2>3. Speicherung & DSGVO-Rechte</h2>
        <p>
          Gemäß der Europäischen Datenschutz-Grundverordnung (DSGVO / GDPR) haben Sie jederzeit das Recht auf Auskunft, Berichtigung und Löschung Ihrer Daten per E-Mail an{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>. Es werden niemals Daten an Dritte verkauft.
        </p>
      </LegalContent>
    );
  }

  return (
    <LegalContent title={title} lastUpdated="2026">
      {banner}
      <h2>1. Responsable du traitement</h2>
      <p>
        <strong>{biz.brandName}</strong> ({biz.founderName}), {biz.postalCode} {biz.city}, Belgique ·{" "}
        <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>.
      </p>

      <h2>2. Données collectées</h2>
      <p>
        Nous traitons uniquement les données strictement nécessaires au suivi de vos commandes, retraits à {biz.city} et expéditions DPD : nom, adresse e-mail, téléphone, adresse de livraison et historique de commande.
      </p>

      <h2>3. Conservation & droits RGPD</h2>
      <p>
        Conformément au Règlement Général sur la Protection des Données (RGPD / GDPR), vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression en écrivant à{" "}
        <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>. Aucune donnée n&apos;est vendue à des tiers.
      </p>
    </LegalContent>
  );
}
