"use client";

import { LegalContent } from "@/components/legal/LegalContent";
import { useLocale } from "next-intl";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";

export default function TermsPage() {
  const { businessConfig: biz, shippingConfig } = useWeVinoStore();
  const lang = useLocale() as WeVinoLang;
  const rates = shippingConfig.shippingRatesEur;

  const title =
    lang === "nl"
      ? "Verkoopsvoorwaarden"
      : lang === "en"
      ? "Sales Conditions"
      : lang === "de"
      ? "Allgemeine Verkaufsbedingungen"
      : "Conditions Générales de Vente";

  const country =
    lang === "nl"
      ? "België"
      : lang === "en"
      ? "Belgium"
      : lang === "de"
      ? "Belgien"
      : "Belgique";

  return (
    <LegalContent title={title} lastUpdated="2026">
      <h2>
        {biz.brandName} · {biz.city} ({country})
      </h2>
      <p>
        <strong>{biz.brandName}</strong> · {biz.founderName} · {biz.city}, {country}
        {biz.bceNumber ? ` · BCE/KBO: ${biz.bceNumber}` : ""} ·{" "}
        {lang === "fr" ? "Tél." : "Tel."} / WhatsApp : {biz.phone} · E-mail :{" "}
        <a href={`mailto:${biz.contactEmail}`}>{biz.contactEmail}</a>.
      </p>

      <h2>
        {lang === "nl"
          ? "Prijzen & Voorraad"
          : lang === "en"
          ? "Pricing & Availability"
          : lang === "de"
          ? "Preise & Verfügbarkeit"
          : "Prix & Disponibilités"}
      </h2>
      <ul>
        <li>
          {lang === "nl"
            ? `Prijzen worden aangegeven exclusief en inclusief ${biz.vatRatePercent}% BTW.`
            : lang === "en"
            ? `Prices are stated excluding and including ${biz.vatRatePercent}% VAT.`
            : lang === "de"
            ? `Preise werden sowohl exklusive als auch inklusive ${biz.vatRatePercent}% MwSt. angegeben.`
            : `Les prix sont indiqués hors TVA (HTVA) et incluant ${biz.vatRatePercent}% de TVA (TVAC).`}
        </li>
        <li>
          {lang === "nl"
            ? "Alle prijzen zijn per fles tenzij anders aangegeven (bv. magnum)."
            : lang === "en"
            ? "All prices are per bottle unless otherwise stated (e.g. magnum)."
            : lang === "de"
            ? "Alle Preise verstehen sich pro Flasche, sofern nicht anders angegeben (z. B. Magnum)."
            : "Tous les prix s'entendent par bouteille, sauf mention contraire (ex. magnum)."}
        </li>
        <li>
          {lang === "nl"
            ? "Alle aanbiedingen zijn geldig zolang de voorraad strekt."
            : lang === "en"
            ? "All prices and allocations are valid while supplies last."
            : lang === "de"
            ? "Alle Angebote und Bestände gelten, solange der Vorrat reicht."
            : "Tous les prix et disponibilités sont valables jusqu'à épuisement des stocks."}
        </li>
      </ul>

      <h2>
        {lang === "nl"
          ? "Afhaling, Levering & Betaling"
          : lang === "en"
          ? "Collection, Shipping & Payment"
          : lang === "de"
          ? "Abholung, Versand & Zahlung"
          : "Enlèvement, Expédition & Paiement"}
      </h2>
      <ul>
        <li>
          {lang === "nl"
            ? `Afhaling in ${biz.city} is gratis na afspraak.`
            : lang === "en"
            ? `Collection in ${biz.city} is free by appointment.`
            : lang === "de"
            ? `Die Abholung in ${biz.city} ist nach Vereinbarung kostenlos.`
            : `L'enlèvement à ${biz.city} est gratuit sur rendez-vous.`}
        </li>
        <li>
          {lang === "nl"
            ? `Verzending binnen België tot 20 kg: € ${rates.BE.toFixed(2).replace(".", ",")} BTW incl. (DPD ~2 dagen)`
            : lang === "en"
            ? `Shipping within Belgium up to 20 kg: € ${rates.BE.toFixed(2)} VAT incl. (DPD ~2 days)`
            : lang === "de"
            ? `Versand innerhalb Belgiens bis 20 kg: € ${rates.BE.toFixed(2).replace(".", ",")} inkl. MwSt. (DPD ~2 Tage)`
            : `Expédition en Belgique jusqu'à 20 kg : ${rates.BE.toFixed(2).replace(".", ",")} € TVAC (DPD ~2 jours)`}
        </li>
        <li>
          {lang === "nl"
            ? `Verzending Nederland € ${rates.NL.toFixed(2).replace(".", ",")}, Luxemburg € ${rates.LU.toFixed(2).replace(".", ",")} & Duitsland € ${rates.DE.toFixed(2).replace(".", ",")} tot 20 kg BTW incl.`
            : lang === "en"
            ? `Shipping to Netherlands € ${rates.NL.toFixed(2)}, Luxembourg € ${rates.LU.toFixed(2)} & Germany € ${rates.DE.toFixed(2)} up to 20 kg VAT incl.`
            : lang === "de"
            ? `Versand Niederlande € ${rates.NL.toFixed(2).replace(".", ",")}, Luxemburg € ${rates.LU.toFixed(2).replace(".", ",")} & Deutschland € ${rates.DE.toFixed(2).replace(".", ",")} bis 20 kg inkl. MwSt.`
            : `Expédition Pays-Bas ${rates.NL.toFixed(2).replace(".", ",")} €, Luxembourg ${rates.LU.toFixed(2).replace(".", ",")} € & Allemagne ${rates.DE.toFixed(2).replace(".", ",")} € jusqu'à 20 kg TVAC`}
        </li>
        <li>
          {lang === "nl"
            ? `Verzending Frankrijk tot 20 kg: € ${rates.FR.toFixed(2).replace(".", ",")} BTW incl.`
            : lang === "en"
            ? `Shipping to France up to 20 kg: € ${rates.FR.toFixed(2)} VAT incl.`
            : lang === "de"
            ? `Versand nach Frankreich bis 20 kg: € ${rates.FR.toFixed(2).replace(".", ",")} inkl. MwSt.`
            : `Expédition en France jusqu'à 20 kg : ${rates.FR.toFixed(2).replace(".", ",")} € TVAC`}
        </li>
        <li>
          {lang === "nl"
            ? "Betaling via bankoverschrijving vooraf of contant bij afhaling."
            : lang === "en"
            ? "Payment via prior bank transfer or cash upon collection."
            : lang === "de"
            ? "Zahlung per Vorabüberweisung oder bar bei Abholung."
            : "Paiement par virement bancaire préalable ou en espèces lors de l'enlèvement."}
        </li>
      </ul>
    </LegalContent>
  );
}
