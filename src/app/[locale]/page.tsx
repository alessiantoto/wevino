import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

import { WeVinoHero } from "./components/WeVinoHero";
import { WeVinoMarquee } from "./components/WeVinoMarquee";
import { WeVinoCollections } from "./components/WeVinoCollections";
import { WineTerroirGrid } from "./components/WineTerroirGrid";
import { WeVinoBentoStory } from "./components/WeVinoBentoStory";
import { HomeReviewsSection } from "./components/HomeReviewsSection";
import { HomeHorecaBanner } from "./components/HomeHorecaBanner";
import { HomeJournalPreview } from "./components/HomeJournalPreview";
import { WeVinoFaq } from "./components/WeVinoFaq";
import { getPublicReviews } from "@/app/actions/admin-reviews";
import {
  generateFAQSchema,
  generateWebSiteSchema,
  generateWineStoreSchema,
} from "@/lib/schema";
import { buildLocaleAlternates, buildLocaleUrl, getOgLocale } from "@/lib/seo-alternates";
import {
  getWeVinoBlogPostsServer,
  getWeVinoWinesServer,
  summarizeWeVinoBlogPosts,
} from "@/lib/wevino-catalog";
import { getShippingConfig } from "@/app/actions/shipping";
import { COUNTRY_OPTIONS, DEFAULT_DPD_RATES_EUR } from "@/utils/shipping";

function buildHomeFaqsByLocale(
  rates: Record<string, number>
): Record<string, Array<{ question: string; answer: string }>> {
  const nonCoreRates = COUNTRY_OPTIONS.filter((o) => o.zone !== "core").map(
    (o) => Number(rates[o.code] ?? o.rate)
  );
  const euMin = Math.min(...nonCoreRates);
  const euMax = Math.max(...nonCoreRates);

  return {
    fr: [
      {
        question: "Comment passer commande sur WeVino ?",
        answer:
          "Ajoutez vos bouteilles à votre panier puis finalisez votre commande en 3 étapes simples (livraison DPD dans 22 pays de l'UE ou retrait gratuit à Liedekerke), ou contactez l'équipe WeVino via notre formulaire de contact pour un conseil personnalisé.",
      },
      {
        question: "Quels sont les délais et tarifs de livraison DPD ?",
        answer: `Expédition assurée depuis la Belgique via DPD (colis ≤20 kg) dans 22 pays de l'UE : Belgique €${rates.BE ?? 12} (gratuit dès €250 en Belgique uniquement), Pays-Bas €${rates.NL ?? 18}, Luxembourg €${rates.LU ?? 18}, Allemagne €${rates.DE ?? 18}, France €${rates.FR ?? 25} TVAC, et Europe continentale €${euMin}–€${euMax}. Commandes > 20 kg et autres destinations sur demande via /contact.`,
      },
      {
        question: "Puis-je retirer ma commande gratuitement à Liedekerke ?",
        answer:
          "Oui. Le retrait est 100% gratuit sur rendez-vous à Liedekerke. Règlement possible par virement anticipé ou sur place.",
      },
      {
        question: "Les prix sont-ils affichés HTVA ou TVAC ?",
        answer:
          "Les deux : utilisez le sélecteur TVAC / HTVA dans la barre supérieure pour basculer instantanément entre prix TTC (TVA 21% incluse) et HTVA pour les professionnels.",
      },
      {
        question: "Comment garantissez-vous la conservation des vins ?",
        answer:
          "Fondé en 2007, WeVino conserve chaque caisse en cave climatisée entre 12 et 14 °C. Toutes les quantités affichées reflètent notre stock réel.",
      },
    ],
    nl: [
      {
        question: "Hoe plaats ik een bestelling bij WeVino?",
        answer:
          "Voeg uw wijnen toe aan uw winkelmand en rond uw bestelling af in 3 duidelijke stappen (DPD-verzending naar 22 EU-landen of gratis afhaling in Liedekerke), of neem contact op met het WeVino-team via ons contactformulier.",
      },
      {
        question: "Wat zijn de DPD-tarieven en hoe werkt de limiet van 20 kg?",
        answer: `Verzekerde DPD-verzending vanuit België per pakket tot 20 kg in 22 EU-landen: België €${rates.BE ?? 12} (gratis vanaf €250 enkel in België), Nederland €${rates.NL ?? 18}, Luxemburg €${rates.LU ?? 18}, Duitsland €${rates.DE ?? 18}, Frankrijk €${rates.FR ?? 25} incl. 21% btw, en overige EU-landen €${euMin}–€${euMax}. Bestellingen > 20 kg en andere landen op aanvraag via /contact.`,
      },
      {
        question: "Kan ik mijn wijn gratis afhalen in Liedekerke?",
        answer:
          "Ja. Afhaling op afspraak in Liedekerke is 100% gratis. Betaling vooraf of ter plaatse (Bancontact / Payconiq / contant).",
      },
      {
        question: "Biedt WeVino prijzen excl. btw en B2B-facturatie?",
        answer:
          "Ja. Gebruik de schakelaar bovenaan op Excl. btw / Incl. btw voor onmiddellijke omschakeling tussen consumenten- en nettoprijzen.",
      },
      {
        question: "Hoe worden de wijnen bewaard?",
        answer:
          "Opgericht in 2007 bewaart WeVino elke fles in een geconditioneerde kelder tussen 12 en 14 °C met uitsluitend actuele voorraad.",
      },
    ],
    en: [
      {
        question: "How do I place an order on WeVino?",
        answer:
          "Add your bottles to the cart and complete our 3-step checkout (DPD shipping across 22 EU countries or free pickup in Liedekerke), or contact the WeVino team via our contact form for personal cellar advice.",
      },
      {
        question: "What are the DPD delivery times and shipping rates?",
        answer: `Insured DPD shipping from Belgium in protective parcels up to 20 kg across 22 EU countries: Belgium €${rates.BE ?? 12} (free from €250 in Belgium only), Netherlands €${rates.NL ?? 18}, Luxembourg €${rates.LU ?? 18}, Germany €${rates.DE ?? 18}, France €${rates.FR ?? 25} incl. 21% VAT, and continental EU €${euMin}–€${euMax}. Orders > 20 kg and other destinations on request via /contact.`,
      },
      {
        question: "Can I pick up my order for free in Liedekerke?",
        answer:
          "Yes. Collection by appointment in Liedekerke is 100% free. Payment is possible in advance by bank transfer or upon pickup.",
      },
      {
        question: "Do you offer Excl. VAT pricing and B2B invoicing?",
        answer:
          "Yes. Use the Incl. VAT / Excl. VAT toggle in the top bar to switch instantly between retail prices and net trade prices.",
      },
      {
        question: "How are the wines stored?",
        answer:
          "Established in 2007, WeVino stores every bottle in a temperature-controlled cellar at 12–14 °C with live physical stock.",
      },
    ],
    de: [
      {
        question: "Wie bestelle ich bei WeVino?",
        answer:
          "Legen Sie Ihre Flaschen in den Warenkorb und schließen Sie die Bestellung in 3 klaren Schritten ab (DPD-Versand in 22 EU-Länder oder kostenlose Abholung in Liedekerke), oder kontaktieren Sie das WeVino-Team über unser Kontaktformular.",
      },
      {
        question: "Wie hoch sind DPD-Lieferzeiten und Versandkosten?",
        answer: `Versicherter DPD-Versand aus Belgien bis 20 kg in 22 EU-Länder: Belgien €${rates.BE ?? 12} (gratis ab €250 nur in Belgien), Niederlande €${rates.NL ?? 18}, Luxemburg €${rates.LU ?? 18}, Deutschland €${rates.DE ?? 18}, Frankreich €${rates.FR ?? 25} inkl. 21% MwSt. sowie übrige EU €${euMin}–€${euMax}. Sendungen > 20 kg und weitere Länder auf Anfrage über /contact.`,
      },
      {
        question: "Kann ich meine Bestellung kostenlos in Liedekerke abholen?",
        answer:
          "Ja. Die Abholung ist nach Vereinbarung in Liedekerke zu 100% kostenlos (Vorabüberweisung oder vor Ort).",
      },
      {
        question: "Bieten Sie Preise exkl. MwSt. und B2B-Rechnungen an?",
        answer:
          "Ja. Nutzen Sie den Umschalter Exkl. MwSt. / MwSt. inkl. in der oberen Leiste für sofortige Nettopreise.",
      },
      {
        question: "Wie werden die Weine gelagert?",
        answer:
          "Seit 2007 lagert WeVino alle Flaschen im klimatisierten Keller bei 12 bis 14 °C. Sämtliche Mengen sind Echtbestände.",
      },
    ],
  };
}

const HOME_FAQS_BY_LOCALE: Record<
  string,
  Array<{ question: string; answer: string }>
> = {
  fr: [
    {
      question: "Comment passer commande sur WeVino ?",
      answer:
        "Ajoutez vos bouteilles à votre panier puis finalisez votre commande en 3 étapes simples (livraison DPD ou retrait gratuit à Liedekerke), ou contactez l'équipe WeVino via notre formulaire de contact pour un conseil personnalisé.",
    },
    {
      question: "Quels sont les délais et tarifs de livraison DPD ?",
      answer:
        "Expédition assurée depuis la Belgique via DPD (colis ≤20 kg) dans 22 pays de l'UE : Belgique €12 (offert dès €250 en Belgique uniquement), Pays-Bas / Luxembourg / Allemagne €18, France €25 TVAC, et Europe continentale €29–€65. Commandes > 20 kg et autres pays sur demande via /contact.",
    },
    {
      question: "Puis-je retirer ma commande gratuitement à Liedekerke ?",
      answer:
        "Oui. Le retrait est 100% gratuit sur rendez-vous à Liedekerke. Règlement possible par virement anticipé ou sur place.",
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
  nl: [
    {
      question: "Hoe bestel ik bij WeVino?",
      answer:
        "Voeg uw flessen toe aan uw winkelmandje en rond uw bestelling in 3 eenvoudige stappen af (DPD-verzending of gratis afhaling in Liedekerke), of neem contact op met het WeVino-team via ons contactformulier voor persoonlijk advies.",
    },
    {
      question: "Wat zijn de levertermijnen en verzendtarieven via DPD?",
      answer:
        "Verzekerde DPD-verzending vanuit België per pakket tot 20 kg in 22 EU-landen: België €12 (gratis vanaf €250 enkel in België), Nederland / Luxemburg / Duitsland €18, Frankrijk €25 incl. btw, en overige EU-landen €29–€65. Bestellingen > 20 kg en andere landen op aanvraag via /contact.",
    },
    {
      question: "Kan ik mijn bestelling gratis afhalen in Liedekerke?",
      answer:
        "Ja. Afhaling op afspraak in Liedekerke is 100% gratis. Betaling is mogelijk vooraf via overschrijving of ter plaatse.",
    },
    {
      question: "Worden de prijzen incl. of excl. btw getoond?",
      answer:
        "Beide: gebruik de schakelaar Incl. btw / Excl. btw in de bovenste balk om onmiddellijk te wisselen tussen consumentenprijzen (21% btw) en nettoprijzen voor professionals.",
    },
    {
      question: "Hoe garanderen jullie de bewaring van de wijnen?",
      answer:
        "Opgericht in 2007 bewaart WeVino elke kist in een geconditioneerde kelder. Alle getoonde aantallen weerspiegelen onze werkelijke voorraad.",
    },
  ],
  en: [
    {
      question: "How do I place an order on WeVino?",
      answer:
        "Add your bottles to the cart and complete your order in 3 clear steps (DPD shipping or free pickup in Liedekerke), or contact the WeVino team via our contact form for personal cellar advice.",
    },
    {
      question: "What are the DPD delivery times and shipping rates?",
      answer:
        "Insured DPD shipping from Belgium in protective parcels up to 20 kg across 22 EU countries: Belgium €12 (free from €250 in Belgium only), Netherlands / Luxembourg / Germany €18, France €25 incl. VAT, and continental EU €29–€65. Orders > 20 kg and other countries on request via /contact.",
    },
    {
      question: "Can I pick up my order for free in Liedekerke?",
      answer:
        "Yes. Collection by appointment in Liedekerke is 100% free. Payment is possible in advance by bank transfer or upon pickup.",
    },
    {
      question: "Are prices shown Incl. VAT or Excl. VAT?",
      answer:
        "Both: use the Incl. VAT / Excl. VAT toggle in the top bar to switch instantly between retail prices (21% VAT included) and net trade prices.",
    },
    {
      question: "How do you guarantee wine storage conditions?",
      answer:
        "Established in 2007, WeVino stores every case in a climate-controlled cellar. All displayed stock quantities reflect real, physical availability.",
    },
  ],
  de: [
    {
      question: "Wie bestelle ich bei WeVino?",
      answer:
        "Legen Sie Ihre Flaschen in den Warenkorb und schließen Sie Ihre Bestellung in 3 klaren Schritten ab (DPD-Versand oder kostenlose Abholung in Liedekerke), oder kontaktieren Sie das WeVino-Team über unser Kontaktformular für eine persönliche Beratung.",
    },
    {
      question: "Wie hoch sind Lieferzeiten und DPD-Versandkosten?",
      answer:
        "Versicherter DPD-Versand aus Belgien bis 20 kg in 22 EU-Länder: Belgien €12 (gratis ab €250 nur in Belgien), Niederlande / Luxemburg / Deutschland €18, Frankreich €25 inkl. MwSt. sowie übrige EU €29–€65. Sendungen > 20 kg und weitere Länder auf Anfrage über /contact.",
    },
    {
      question: "Kann ich meine Bestellung kostenlos in Liedekerke abholen?",
      answer:
        "Ja. Die Abholung ist nach Vereinbarung in Liedekerke zu 100% kostenlos. Zahlung per Vorabüberweisung oder vor Ort.",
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
      "Caviste digital depuis 2007 à Liedekerke (Belgique). 94+ vins d'exception en stock réel (Bordeaux, Bourgogne, Barolo, Priorat), prix HTVA & TVAC 21%. Livraison DPD dans 22 pays de l'UE ≤20 kg (BE €12, offert ≥ €250 Belgique uniquement ; NL/LU/DE €18, FR €25 ; Europe €29–€65) ou retrait gratuit.",
    imageAlt: "WEVINO | Grands Crus & Cave Sommelier à Liedekerke, Belgique",
  },
  nl: {
    title: "WEVINO | Grands Crus & Exclusieve Wijnen | Liedekerke, België",
    description:
      "Digitale wijnkelder sinds 2007 in Liedekerke (België). 94+ topwijnen op reële voorraad (Bordeaux, Bourgogne, Barolo, Priorat), prijzen excl. & incl. 21% btw. DPD-levering in 22 EU-landen ≤20 kg (BE €12, gratis ≥ €250 enkel België; NL/LU/DE €18, FR €25; EU €29–€65) of gratis afhaling.",
    imageAlt: "WEVINO | Grands Crus & Wijnkelder in Liedekerke, België",
  },
  en: {
    title: "WEVINO | Grand Crus & Fine Wines | Liedekerke, Belgium",
    description:
      "Digital wine cellar since 2007 in Liedekerke (Belgium). 94+ fine wines in real stock (Bordeaux, Burgundy, Barolo, Priorat), Excl. & Incl. 21% VAT pricing. DPD delivery across 22 EU countries ≤20 kg (BE €12, free ≥ €250 Belgium only; NL/LU/DE €18, FR €25; EU €29–€65) or free pickup.",
    imageAlt: "WEVINO | Grand Crus & Wine Cellar in Liedekerke, Belgium",
  },
  de: {
    title: "WEVINO | Grands Crus & Spitzenweine | Liedekerke, Belgien",
    description:
      "Digitaler Weinkeller seit 2007 in Liedekerke (Belgien). 94+ Spitzenweine im Echtbestand (Bordeaux, Burgund, Barolo, Priorat), Preise Exkl. & Inkl. 21% MwSt. DPD-Versand in 22 EU-Länder ≤20 kg (BE €12, gratis ≥ €250 nur Belgien; NL/LU/DE €18, FR €25; EU €29–€65) oder kostenlose Abholung.",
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
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: ["/images/wine/hero-cellar.jpg"],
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

  const [wines, posts, shippingCfg, publicReviews] = await Promise.all([
    getWeVinoWinesServer(),
    getWeVinoBlogPostsServer(),
    getShippingConfig(),
    getPublicReviews().catch(() => []),
  ]);

  const rates: Record<string, number> = {
    ...DEFAULT_DPD_RATES_EUR,
    ...(shippingCfg?.shipping_rates_eur || {}),
  };
  const faqsByLocale = buildHomeFaqsByLocale(rates);

  const webSiteSchema = generateWebSiteSchema();
  const wineStoreSchema = generateWineStoreSchema(locale);
  const faqSchema = generateFAQSchema(faqsByLocale[locale] || faqsByLocale.fr);
  const postPreviews = summarizeWeVinoBlogPosts(posts).slice(0, 3);

  const flagshipSlugs = new Set([
    "domaine-allary-haut-brion-2010-pessac-leognan",
    "chateau-cos-d-estournel-2008-saint-estephe",
    "remi-jobard-meursault-1er-cru-les-genevrieres-2023-meursault",
    "vincent-dauvissat-chablis-1er-cru-vaillons-2020-chablis",
    "domaine-de-trevallon-rouge-2019-provence-alpilles",
    "laurel-de-clos-erasmus-2018-priorat",
    "chateau-latour-a-pomerol-2017-pomerol",
    "lopez-de-heredia-vina-tondonia-rioja-reserva-2011-rioja",
    "chateau-gruaud-larose-2021-saint-julien",
    "chateau-tour-de-mons-2020-margaux",
    "francois-cotat-les-monts-damnes-2022-sancerre",
    "produttori-del-barbaresco-2019-barbaresco",
    "domaine-de-la-janasse-chateauneuf-du-pape-2021-chateauneuf-du-pape",
    "champagne-de-castellane-nv-champagne",
    "petrolo-torrione-2020-toscane",
  ]);
  const showcaseCandidates = wines.filter((w) => flagshipSlugs.has(w.slug));
  const showcaseWines = (showcaseCandidates.length >= 15 ? showcaseCandidates : wines).slice(0, 15);

  const regionStats: Record<string, { count: number; minIncl: number; minExcl: number }> = {};
  for (const w of wines) {
    const existing = regionStats[w.region];
    if (!existing) {
      regionStats[w.region] = { count: 1, minIncl: w.priceInclVat, minExcl: w.priceExclVat };
    } else {
      existing.count += 1;
      if (w.priceInclVat < existing.minIncl) existing.minIncl = w.priceInclVat;
      if (w.priceExclVat < existing.minExcl) existing.minExcl = w.priceExclVat;
    }
  }

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden selection:bg-[#5E1724] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([webSiteSchema, wineStoreSchema, faqSchema]).replace(/</g, "\\u003c"),
        }}
      />
      <WeVinoHero />
      <WeVinoMarquee wineCount={wines.length} />
      <WeVinoCollections wines={showcaseWines} totalCount={wines.length} />
      <WineTerroirGrid regionStats={regionStats} />
      <WeVinoBentoStory wineCount={wines.length} />
      <HomeReviewsSection reviews={publicReviews} />
      <HomeHorecaBanner />
      <HomeJournalPreview posts={postPreviews} />
      <WeVinoFaq />
    </div>
  );
}
