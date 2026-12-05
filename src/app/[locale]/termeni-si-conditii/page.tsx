"use client";

import { LegalContent } from "@/components/legal/LegalContent";
import { useWeVinoStore } from "@/store/useWeVinoStore";

export default function TermsPage() {
  const lang = useWeVinoStore((s) => s.lang);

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
      <h2>WeVino · Liedekerke ({country})</h2>
      <p>
        <strong>WeVino</strong> · Jurgen De Weghe · Vijfhoekstraat 55, 1770 Liedekerke, {country} ·{" "}
        {lang === "fr" ? "Tél." : "Tel."} / WhatsApp : +32 475 39 87 55 · E-mail : jdeweghe@wevino.be.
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
            ? "Prijzen worden aangegeven exclusief en inclusief 21% BTW."
            : lang === "en"
            ? "Prices are stated excluding and including 21% VAT."
            : lang === "de"
            ? "Preise werden sowohl exklusive als auch inklusive 21% MwSt. angegeben."
            : "Les prix sont indiqués hors TVA (HTVA) et incluant 21% de TVA (TVAC)."}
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
            ? "Afhaling in Liedekerke (Vijfhoekstraat 55) is gratis na afspraak."
            : lang === "en"
            ? "Collection in Liedekerke (Vijfhoekstraat 55) is free by appointment."
            : lang === "de"
            ? "Die Abholung in Liedekerke (Vijfhoekstraat 55) ist nach Vereinbarung kostenlos."
            : "L'enlèvement à Liedekerke (Vijfhoekstraat 55) est gratuit sur rendez-vous."}
        </li>
        <li>
          {lang === "nl"
            ? "Verzending binnen België tot 20 kg: € 12,00 BTW incl. (DPD ~2 dagen)"
            : lang === "en"
            ? "Shipping within Belgium up to 20 kg: € 12.00 VAT incl. (DPD ~2 days)"
            : lang === "de"
            ? "Versand innerhalb Belgiens bis 20 kg: € 12,00 inkl. MwSt. (DPD ~2 Tage)"
            : "Expédition en Belgique jusqu'à 20 kg : 12,00 € TVAC (DPD ~2 jours)"}
        </li>
        <li>
          {lang === "nl"
            ? "Verzending Nederland, Luxemburg & Duitsland tot 20 kg: € 18,00 BTW incl."
            : lang === "en"
            ? "Shipping to Netherlands, Luxembourg & Germany up to 20 kg: € 18.00 VAT incl."
            : lang === "de"
            ? "Versand Niederlande, Luxemburg & Deutschland bis 20 kg: € 18,00 inkl. MwSt."
            : "Expédition Pays-Bas, Luxembourg & Allemagne jusqu'à 20 kg : 18,00 € TVAC"}
        </li>
        <li>
          {lang === "nl"
            ? "Verzending Frankrijk tot 20 kg: € 25,00 BTW incl."
            : lang === "en"
            ? "Shipping to France up to 20 kg: € 25.00 VAT incl."
            : lang === "de"
            ? "Versand nach Frankreich bis 20 kg: € 25,00 inkl. MwSt."
            : "Expédition en France jusqu'à 20 kg : 25,00 € TVAC"}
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
