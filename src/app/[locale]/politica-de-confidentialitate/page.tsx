"use client";

import { LegalContent } from "@/components/legal/LegalContent";
import { useWeVinoStore } from "@/store/useWeVinoStore";

export default function PrivacyPolicyPage() {
  const lang = useWeVinoStore((s) => s.lang);
  const title =
    lang === "nl"
      ? "Privacybeleid"
      : lang === "en"
      ? "Privacy Policy"
      : lang === "de"
      ? "Datenschutzerklärung"
      : "Politique de Confidentialité";

  if (lang === "nl") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Verwerkingsverantwoordelijke</h2>
        <p>
          <strong>WeVino</strong> (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, België ·{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a> · +32 475 39 87 55.
        </p>

        <h2>2. Verzamelde gegevens</h2>
        <p>
          Wij verwerken uitsluitend de gegevens die nodig zijn voor de opvolging van uw bestellingen, afhalingen in Liedekerke en DPD-verzendingen: naam, e-mailadres, telefoonnummer, leveradres en bestelhistoriek.
        </p>

        <h2>3. Bewaring & AVG / GDPR-rechten</h2>
        <p>
          Conform de Algemene Verordening Gegevensbescherming (AVG / GDPR) beschikt u over het recht op inzage, correctie en verwijdering door te schrijven naar{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>. Gegevens worden nooit verkocht aan derden.
        </p>
      </LegalContent>
    );
  }

  if (lang === "en") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Data Controller</h2>
        <p>
          <strong>WeVino</strong> (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, Belgium ·{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a> · +32 475 39 87 55.
        </p>

        <h2>2. Data Collected</h2>
        <p>
          We only process personal details strictly required to fulfill your orders, Liedekerke pickups and DPD deliveries: name, email address, phone number, delivery address and order history.
        </p>

        <h2>3. Retention & GDPR Rights</h2>
        <p>
          Under the European General Data Protection Regulation (GDPR), you have the right to access, rectify or delete your data by writing to{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>. No data is ever sold to third parties.
        </p>
      </LegalContent>
    );
  }

  if (lang === "de") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Verantwortlicher</h2>
        <p>
          <strong>WeVino</strong> (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, Belgien ·{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a> · +32 475 39 87 55.
        </p>

        <h2>2. Erhobene Daten</h2>
        <p>
          Wir verarbeiten ausschließlich die Daten, die für die Abwicklung Ihrer Bestellungen, Abholungen in Liedekerke und DPD-Sendungen erforderlich sind: Name, E-Mail-Adresse, Telefonnummer, Lieferadresse und Bestellhistorie.
        </p>

        <h2>3. Speicherung & DSGVO-Rechte</h2>
        <p>
          Gemäß der Europäischen Datenschutz-Grundverordnung (DSGVO / GDPR) haben Sie jederzeit das Recht auf Auskunft, Berichtigung und Löschung Ihrer Daten per E-Mail an{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>. Es werden niemals Daten an Dritte verkauft.
        </p>
      </LegalContent>
    );
  }

  return (
    <LegalContent title={title} lastUpdated="2026">
      <h2>1. Responsable du traitement</h2>
      <p>
        <strong>WeVino</strong> (Jurgen De Weghe), Vijfhoekstraat 55, 1770 Liedekerke, Belgique ·{" "}
        <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a> · +32 475 39 87 55.
      </p>

      <h2>2. Données collectées</h2>
      <p>
        Nous traitons uniquement les données strictement nécessaires au suivi de vos commandes, retraits à Liedekerke et expéditions DPD : nom, adresse e-mail, téléphone, adresse de livraison et historique de commande.
      </p>

      <h2>3. Conservation & droits RGPD</h2>
      <p>
        Conformément au Règlement Général sur la Protection des Données (RGPD / GDPR), vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression en écrivant à{" "}
        <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>. Aucune donnée n&apos;est vendue à des tiers.
      </p>
    </LegalContent>
  );
}
