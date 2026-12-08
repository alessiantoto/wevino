"use client";

import { LegalContent } from "@/components/legal/LegalContent";
import { useLocale } from "next-intl";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";

export default function ReturnPolicyPage() {
  const lang = useLocale() as WeVinoLang;
  const biz = useWeVinoStore((s) => s.businessConfig);
  const title =
    lang === "nl"
      ? "Retourbeleid"
      : lang === "en"
      ? "Returns & Provenance Policy"
      : lang === "de"
      ? "Widerrufs- & Rückgaberecht"
      : "Politique de Retour";

  if (lang === "nl") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Herroepingsrecht (B2C België / EU)</h2>
        <p>
          Conform het Belgische Wetboek van Economisch Recht (Boek VI) beschikt iedere particuliere consument over 14 kalenderdagen herroepingsrecht, op voorwaarde dat de flessen ongeopend, onbeschadigd en in originele staat (intacte capsule en etiket) worden teruggezonden.
        </p>

        <h2>2. Transportschade via DPD</h2>
        <p>
          Bij breuk tijdens een DPD-levering vragen wij dit binnen 48 uur met foto&apos;s te melden via{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a> of WhatsApp op {biz.phone} zodat wij meteen een vervanging of terugbetaling kunnen regelen.
        </p>
      </LegalContent>
    );
  }

  if (lang === "en") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Right of Withdrawal (B2C Belgium / EU)</h2>
        <p>
          In accordance with the Belgian Code of Economic Law (Book VI), private consumers have a 14-calendar-day withdrawal period, provided that bottles are returned unopened, undamaged and in original condition (intact capsule and label).
        </p>

        <h2>2. DPD Transit Damage</h2>
        <p>
          In the event of breakage during a DPD delivery, please report it within 48 hours with photos to{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a> or via WhatsApp at {biz.phone} so we can arrange an immediate replacement or refund.
        </p>
      </LegalContent>
    );
  }

  if (lang === "de") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Widerrufsrecht (B2C Belgien / EU)</h2>
        <p>
          Gemäß dem belgischen Wirtschaftsgesetzbuch (Buch VI) steht Privatverbrauchern ein 14-tägiges Widerrufsrecht zu, sofern die Flaschen ungeöffnet, unbeschädigt und im Originalzustand (unversehrte Kapsel und Etikett) zurückgesendet werden.
        </p>

        <h2>2. DPD-Transportschäden</h2>
        <p>
          Sollte es bei einer DPD-Lieferung zu Glasbruch kommen, melden Sie dies bitte innerhalb von 48 Stunden mit Fotos an{" "}
          <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a> oder per WhatsApp unter {biz.phone}, damit wir umgehend Ersatz oder eine Erstattung veranlassen können.
        </p>
      </LegalContent>
    );
  }

  return (
    <LegalContent title={title} lastUpdated="2026">
      <h2>1. Droit de rétractation (B2C Belgique / UE)</h2>
      <p>
        Conformément au Code de droit économique belge (Livre VI), tout consommateur particulier dispose d&apos;un délai de 14 jours calendrier pour se rétracter, sous réserve que les bouteilles soient retournées intactes, non ouvertes et dans leur état d&apos;origine (capsule et étiquette intactes).
      </p>

      <h2>2. Avaries de transport DPD</h2>
      <p>
        En cas de casse constatée lors d&apos;une livraison DPD, veuillez signaler l&apos;incident sous 48 heures avec photos à{" "}
        <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a> ou par WhatsApp au {biz.phone} afin d&apos;organiser un remplacement ou remboursement immédiat.
      </p>
    </LegalContent>
  );
}
