import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

import { PrimeraHero } from "./components/PrimeraHero";
import { PrimeraMarquee } from "./components/PrimeraMarquee";
import { PrimeraCollections } from "./components/PrimeraCollections";
import { WineTerroirGrid } from "./components/WineTerroirGrid";
import { PrimeraBentoStory } from "./components/PrimeraBentoStory";
import { HomeHorecaBanner } from "./components/HomeHorecaBanner";
import { HomeJournalPreview } from "./components/HomeJournalPreview";
import { PrimeraFaq } from "./components/PrimeraFaq";
import {
  generateFAQSchema,
  generateWebSiteSchema,
  generateWineStoreSchema,
} from "@/lib/schema";
import { buildLocaleAlternates, buildLocaleUrl, getOgLocale } from "@/lib/seo-alternates";

const HOME_FAQS_BY_LOCALE: Record<
  string,
  Array<{ question: string; answer: string }>
> = {
  fr: [
    {
      question: "Comment passer commande sur WeVino ?",
      answer:
        "Ajoutez vos bouteilles à votre panier puis finalisez votre commande en 3 étapes simples (livraison DPD ou retrait gratuit à Liedekerke), ou contactez directement Jurgen via WhatsApp pour un conseil personnalisé.",
    },
    {
      question: "Quels sont les délais et tarifs de livraison DPD ?",
      answer:
        "Les expéditions partent généralement sous 2 jours via DPD en emballage sécurisé : Belgique €12 TVAC (≤20 kg), Pays-Bas / Luxembourg / Allemagne €18 TVAC (≤20 kg), France €25 TVAC (≤20 kg).",
    },
    {
      question: "Puis-je retirer ma commande gratuitement à Liedekerke ?",
      answer:
        "Oui. Le retrait est 100% gratuit sur rendez-vous à Vijfhoekstraat 55, 1770 Liedekerke. Règlement possible par virement anticipé ou sur place.",
    },
    {
      question: "Les prix sont-ils affichés HTVA ou TVAC ?",
      answer:
        "Les deux : utilisez le sélecteur TVAC / HTVA dans la barre supérieure pour basculer instantanément entre prix TTC (TVA 21% incluse) et HTVA pour les professionnels.",
    },
    {
      question: "Comment garantissez-vous la conservation des vins ?",
      answer:
        "Fondé en 2007, WeVino conserve chaque caisse en cave climatisée. Toutes les quantités affichées reflètent notre stock réel disponible.",
    },
  ],
  de: [
    {
      question: "Wie bestelle ich bei WeVino?",
      answer:
        "Legen Sie Ihre Flaschen in den Warenkorb und schließen Sie Ihre Bestellung in 3 klaren Schritten ab (DPD-Versand oder kostenlose Abholung in Liedekerke), oder schreiben Sie Jurgen direkt über WhatsApp für eine persönliche Beratung.",
    },
    {
      question: "Wie hoch sind Lieferzeiten und DPD-Versandkosten?",
      answer:
        "Der Versand erfolgt in der Regel innerhalb von 2 Tagen versichert per DPD: Belgien €12 inkl. MwSt. (≤20 kg), Niederlande / Luxemburg / Deutschland €18 inkl. MwSt. (≤20 kg), Frankreich €25 inkl. MwSt. (≤20 kg).",
    },
    {
      question: "Kann ich meine Bestellung kostenlos in Liedekerke abholen?",
      answer:
        "Ja. Die Abholung ist nach Vereinbarung an der Vijfhoekstraat 55, 1770 Liedekerke zu 100% kostenlos. Zahlung per Vorabüberweisung oder vor Ort.",
    },
    {
      question: "Werden Preise inkl. oder exkl. MwSt. angezeigt?",
      answer:
        "Beides: Nutzen Sie den Umschalter MwSt. inkl. / Exkl. MwSt. in der oberen Leiste, um sofort zwischen Bruttopreisen (21% MwSt.) und Nettopreisen für Gewerbekunden zu wechseln.",
    },
    {
      question: "Wie garantieren Sie die optimale Lagerung der Weine?",
      answer:
        "Seit der Gründung 2007 lagert WeVino jede Kiste im klimatisierten Keller zwischen 12 und 14 °C. Alle angezeigten Mengen entsprechen unserem tatsächlichen Bestand.",
    },
  ],
};

const HOME_META: Record<
  string,
  { title: string; description: string; imageAlt: string }
> = {
  fr: {
    title: "WEVINO | Grands Crus & Vins Exclusifs | Liedekerke, Belgique",
    description:
      "Caviste digital depuis 2007 à Vijfhoekstraat 55, 1770 Liedekerke (Belgique). 94+ vins d'exception en stock réel (Bordeaux, Bourgogne, Barolo, Priorat), prix HTVA & TVAC 21%. Livraison DPD en BE, NL, LU, DE, FR ou retrait gratuit sur place.",
    imageAlt: "WEVINO | Grands Crus & Cave Sommelier à Liedekerke, Belgique",
  },
  nl: {
    title: "WEVINO | Grands Crus & Exclusieve Wijnen | Liedekerke, België",
    description:
      "Digitale wijnkelder sinds 2007 aan de Vijfhoekstraat 55, 1770 Liedekerke (België). 94+ topwijnen op reële voorraad (Bordeaux, Bourgogne, Barolo, Priorat), prijzen excl. & incl. 21% btw. DPD-levering in BE, NL, LU, DE, FR of gratis afhaling.",
    imageAlt: "WEVINO | Grands Crus & Wijnkelder in Liedekerke, België",
  },
  en: {
    title: "WEVINO | Grand Crus & Fine Wines | Liedekerke, Belgium",
    description:
      "Digital wine cellar since 2007 at Vijfhoekstraat 55, 1770 Liedekerke (Belgium). 94+ fine wines in real stock (Bordeaux, Burgundy, Barolo, Priorat), Excl. & Incl. 21% VAT pricing. DPD shipping to BE, NL, LU, DE, FR or free pickup.",
    imageAlt: "WEVINO | Grand Crus & Wine Cellar in Liedekerke, Belgium",
  },
  de: {
    title: "WEVINO | Grands Crus & Spitzenweine | Liedekerke, Belgien",
    description:
      "Digitaler Weinkeller seit 2007 an der Vijfhoekstraat 55, 1770 Liedekerke (Belgien). 94+ Spitzenweine im Echtbestand (Bordeaux, Burgund, Barolo, Priorat), Preise Exkl. & Inkl. 21% MwSt. DPD-Versand nach BE, NL, LU, DE, FR oder kostenlose Abholung.",
    imageAlt: "WEVINO | Grands Crus & Weinkeller in Liedekerke, Belgien",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = HOME_META[locale] || HOME_META.fr;
  const alternates = buildLocaleAlternates("/", locale);

  return {
    title: copy.title,
    description: copy.description,
    alternates,
    openGraph: {
      type: "website",
      locale: getOgLocale(locale),
      url: buildLocaleUrl("/", locale),
      siteName: "WEVINO",
      title: copy.title,
      description: copy.description,
      images: [
        {
          url: "/images/wine/hero-cellar.jpg",
          width: 1200,
          height: 630,
          alt: copy.imageAlt,
        },
      ],
    },
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const webSiteSchema = generateWebSiteSchema();
  const wineStoreSchema = generateWineStoreSchema(locale);
  const faqSchema = generateFAQSchema(HOME_FAQS_BY_LOCALE[locale] || HOME_FAQS_BY_LOCALE.fr);

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden selection:bg-[#5E1724] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([webSiteSchema, wineStoreSchema, faqSchema]),
        }}
      />
      <PrimeraHero />
      <PrimeraMarquee />
      <PrimeraCollections />
      <WineTerroirGrid />
      <PrimeraBentoStory />
      <HomeHorecaBanner />
      <HomeJournalPreview />
      <PrimeraFaq />
    </div>
  );
}
