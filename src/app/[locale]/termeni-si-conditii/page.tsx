"use client";

import { LegalContent } from "@/components/legal/LegalContent";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";

export default function TermsPage() {
  const { businessConfig: biz, shippingConfig } = useWeVinoStore();
  const lang = useLocale() as WeVinoLang;
  const rates = shippingConfig.shippingRatesEur;
  const threshold = shippingConfig.freeShippingThresholdEur;
  const freeEnabled = shippingConfig.freeShippingEnabled && threshold > 0;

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
        <strong>{biz.brandName}</strong> · {biz.founderName} · {biz.postalCode} {biz.city}, {country}
        {biz.bceNumber ? ` · TVA / BTW: ${biz.bceNumber}` : ""} · E-mail :{" "}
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
            ? `Verzending binnen België tot 20 kg: € ${rates.BE.toFixed(2).replace(".", ",")} btw incl. (DPD ~1–2 werkdagen)`
            : lang === "en"
            ? `Shipping within Belgium up to 20 kg: € ${rates.BE.toFixed(2)} VAT incl. (DPD ~1–2 business days)`
            : lang === "de"
            ? `Versand innerhalb Belgiens bis 20 kg: € ${rates.BE.toFixed(2).replace(".", ",")} inkl. MwSt. (DPD ~1–2 Werktage)`
            : `Expédition en Belgique jusqu'à 20 kg : ${rates.BE.toFixed(2).replace(".", ",")} € TVAC (DPD ~1–2 jours ouvrables)`}
        </li>
        <li>
          {lang === "nl"
            ? `Nederland € ${rates.NL.toFixed(2).replace(".", ",")}, Luxemburg € ${rates.LU.toFixed(2).replace(".", ",")} & Duitsland € ${rates.DE.toFixed(2).replace(".", ",")} tot 20 kg btw incl. (~2–4 werkdagen)`
            : lang === "en"
            ? `Netherlands € ${rates.NL.toFixed(2)}, Luxembourg € ${rates.LU.toFixed(2)} & Germany € ${rates.DE.toFixed(2)} up to 20 kg VAT incl. (~2–4 business days)`
            : lang === "de"
            ? `Niederlande € ${rates.NL.toFixed(2).replace(".", ",")}, Luxemburg € ${rates.LU.toFixed(2).replace(".", ",")} & Deutschland € ${rates.DE.toFixed(2).replace(".", ",")} bis 20 kg inkl. MwSt. (~2–4 Werktage)`
            : `Pays-Bas ${rates.NL.toFixed(2).replace(".", ",")} €, Luxembourg ${rates.LU.toFixed(2).replace(".", ",")} € & Allemagne ${rates.DE.toFixed(2).replace(".", ",")} € jusqu'à 20 kg TVAC (~2–4 jours ouvrables)`}
        </li>
        <li>
          {lang === "nl"
            ? `Frankrijk tot 20 kg: € ${rates.FR.toFixed(2).replace(".", ",")} btw incl. (~2–4 werkdagen)`
            : lang === "en"
            ? `France up to 20 kg: € ${rates.FR.toFixed(2)} VAT incl. (~2–4 business days)`
            : lang === "de"
            ? `Frankreich bis 20 kg: € ${rates.FR.toFixed(2).replace(".", ",")} inkl. MwSt. (~2–4 Werktage)`
            : `France jusqu'à 20 kg : ${rates.FR.toFixed(2).replace(".", ",")} € TVAC (~2–4 jours ouvrables)`}
        </li>
        {freeEnabled && (
          <li>
            {lang === "nl"
              ? `Gratis levering vanaf € ${threshold} btw incl. enkel voor België (andere landen op aanvraag).`
              : lang === "en"
              ? `Free shipping from € ${threshold} VAT incl. for Belgium only (other countries on request).`
              : lang === "de"
              ? `Kostenloser Versand ab € ${threshold} inkl. MwSt. nur für Belgien (andere Länder auf Anfrage).`
              : `Livraison offerte dès ${threshold} € TVAC uniquement pour la Belgique (autres pays sur demande).`}
          </li>
        )}
        <li>
          {lang === "nl"
            ? `West- & Noord-Centraal Europa tot 20 kg: Oostenrijk & Denemarken € ${rates.AT.toFixed(2).replace(".", ",")} · Italië € ${rates.IT.toFixed(2).replace(".", ",")} · Polen € ${rates.PL.toFixed(2).replace(".", ",")} btw incl. (~3–5 werkdagen)`
            : lang === "en"
            ? `Western & North-Central EU up to 20 kg: Austria & Denmark € ${rates.AT.toFixed(2)} · Italy € ${rates.IT.toFixed(2)} · Poland € ${rates.PL.toFixed(2)} VAT incl. (~3–5 business days)`
            : lang === "de"
            ? `West- & Nord-Mitteleuropa bis 20 kg: Österreich & Dänemark € ${rates.AT.toFixed(2).replace(".", ",")} · Italien € ${rates.IT.toFixed(2).replace(".", ",")} · Polen € ${rates.PL.toFixed(2).replace(".", ",")} inkl. MwSt. (~3–5 Werktage)`
            : `Europe occidentale & nord-centrale jusqu'à 20 kg : Autriche & Danemark ${rates.AT.toFixed(2).replace(".", ",")} € · Italie ${rates.IT.toFixed(2).replace(".", ",")} € · Pologne ${rates.PL.toFixed(2).replace(".", ",")} € TVAC (~3–5 jours ouvrables)`}
        </li>
        <li>
          {lang === "nl"
            ? `Centraal-Europa tot 20 kg: Tsjechië & Slowakije € ${rates.CZ.toFixed(2).replace(".", ",")} · Hongarije & Slovenië € ${rates.HU.toFixed(2).replace(".", ",")} btw incl. (~3–6 werkdagen)`
            : lang === "en"
            ? `Central Europe up to 20 kg: Czechia & Slovakia € ${rates.CZ.toFixed(2)} · Hungary & Slovenia € ${rates.HU.toFixed(2)} VAT incl. (~3–6 business days)`
            : lang === "de"
            ? `Mitteleuropa bis 20 kg: Tschechien & Slowakei € ${rates.CZ.toFixed(2).replace(".", ",")} · Ungarn & Slowenien € ${rates.HU.toFixed(2).replace(".", ",")} inkl. MwSt. (~3–6 Werktage)`
            : `Europe centrale jusqu'à 20 kg : Tchéquie & Slovaquie ${rates.CZ.toFixed(2).replace(".", ",")} € · Hongrie & Slovénie ${rates.HU.toFixed(2).replace(".", ",")} € TVAC (~3–6 jours ouvrables)`}
        </li>
        <li>
          {lang === "nl"
            ? `Iberië & Adriatische regio tot 20 kg: Spanje € ${rates.ES.toFixed(2).replace(".", ",")} · Portugal & Kroatië € ${rates.PT.toFixed(2).replace(".", ",")} btw incl. (~4–7 werkdagen · Ierland niet mogelijk)`
            : lang === "en"
            ? `Iberian Peninsula & Adriatic up to 20 kg: Spain € ${rates.ES.toFixed(2)} · Portugal & Croatia € ${rates.PT.toFixed(2)} VAT incl. (~4–7 business days · Ireland unavailable)`
            : lang === "de"
            ? `Iberische Halbinsel & Adria bis 20 kg: Spanien € ${rates.ES.toFixed(2).replace(".", ",")} · Portugal & Kroatien € ${rates.PT.toFixed(2).replace(".", ",")} inkl. MwSt. (~4–7 Werktage · Irland nicht möglich)`
            : `Péninsule ibérique & Adriatique jusqu'à 20 kg : Espagne ${rates.ES.toFixed(2).replace(".", ",")} € · Portugal & Croatie ${rates.PT.toFixed(2).replace(".", ",")} € TVAC (~4–7 jours ouvrables · Irlande indisponible)`}
        </li>
        <li>
          {lang === "nl"
            ? `Zuidoost- & Baltische EU tot 20 kg: Roemenië, Bulgarije, Estland, Letland & Litouwen € ${rates.RO.toFixed(2).replace(".", ",")} · Griekenland € ${rates.GR.toFixed(2).replace(".", ",")} btw incl. (~5–8 werkdagen)`
            : lang === "en"
            ? `South-Eastern & Baltic EU up to 20 kg: Romania, Bulgaria, Estonia, Latvia & Lithuania € ${rates.RO.toFixed(2)} · Greece € ${rates.GR.toFixed(2)} VAT incl. (~5–8 business days)`
            : lang === "de"
            ? `Südost- & Baltische EU bis 20 kg: Rumänien, Bulgarien, Estland, Lettland & Litauen € ${rates.RO.toFixed(2).replace(".", ",")} · Griechenland € ${rates.GR.toFixed(2).replace(".", ",")} inkl. MwSt. (~5–8 Werktage)`
            : `Europe du Sud-Est & Baltique jusqu'à 20 kg : Roumanie, Bulgarie, Estonie, Lettonie & Lituanie ${rates.RO.toFixed(2).replace(".", ",")} € · Grèce ${rates.GR.toFixed(2).replace(".", ",")} € TVAC (~5–8 jours ouvrables)`}
        </li>
        <li>
          {lang === "nl" ? (
            <>
              Verenigd Koninkrijk, Zwitserland, Noorwegen, Finland, Zweden, eilanden & bestellingen &gt; 20 kg: verzending op offerte via onze{" "}
              <Link href="/contact">contactpagina</Link>.
            </>
          ) : lang === "en" ? (
            <>
              United Kingdom, Switzerland, Norway, Finland, Sweden, islands &amp; orders &gt; 20 kg: shipped on quote via our{" "}
              <Link href="/contact">contact page</Link>.
            </>
          ) : lang === "de" ? (
            <>
              Vereinigtes Königreich, Schweiz, Norwegen, Finnland, Schweden, Inseln &amp; Bestellungen &gt; 20 kg: Versand auf Anfrage über unsere{" "}
              <Link href="/contact">Kontaktseite</Link>.
            </>
          ) : (
            <>
              Royaume-Uni, Suisse, Norvège, Finlande, Suède, îles &amp; commandes &gt; 20 kg : expédition sur devis via notre{" "}
              <Link href="/contact">page de contact</Link>.
            </>
          )}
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
