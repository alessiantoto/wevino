import type { WeVinoLang } from "@/store/useWeVinoStore";
import type { BlogCategoryKey } from "./wevino-blog-types";

export interface BlogCategoryMeta {
  key: BlogCategoryKey;
  label: Record<WeVinoLang, string>;
  description: Record<WeVinoLang, string>;
}

export const WEVINO_BLOG_CATEGORIES: Record<BlogCategoryKey, BlogCategoryMeta> = {
  terroirs: {
    key: "terroirs",
    label: {
      fr: "Terroirs & Appellations",
      nl: "Terroirs & Appellaties",
      en: "Terroirs & Appellations",
      de: "Terroirs & Appellationen",
    },
    description: {
      fr: "Sols, cépages et comparatifs entre grandes régions viticoles de France, d'Italie et d'Espagne.",
      nl: "Bodems, druivenrassen en vergelijkingen tussen grote wijnstreken uit Frankrijk, Italië en Spanje.",
      en: "Soils, grape varieties and side-by-side comparisons across France, Italy and Spain.",
      de: "Böden, Rebsorten und Vergleiche großer Weinregionen aus Frankreich, Italien und Spanien.",
    },
  },
  service: {
    key: "service",
    label: {
      fr: "Cave & Service",
      nl: "Kelder & Service",
      en: "Cellar & Service",
      de: "Keller & Service",
    },
    description: {
      fr: "Températures de dégustation, carafage, formats Magnum et constitution d'une cave équilibrée.",
      nl: "Schenktemperaturen, karafferen, Magnumflessen en een slimme opbouw van uw wijnkelder.",
      en: "Serving temperatures, decanting, Magnum formats and building a balanced home cellar.",
      de: "Trinktemperaturen, Dekantieren, Magnumformate und der kluge Aufbau des eigenen Vorrats.",
    },
  },
  accords: {
    key: "accords",
    label: {
      fr: "Accords & Gastronomie",
      nl: "Gastronomie & Combinaties",
      en: "Food & Wine Pairings",
      de: "Wein & Kulinarik",
    },
    description: {
      fr: "Mariages précis avec la cuisine belge, les produits de la mer du Nord, le gibier et les fromages affinés.",
      nl: "Doordachte combinaties met Belgische klassiekers, Noordzeevis, wildgerechten en gerijpte kazen.",
      en: "Tested pairings for Belgian classics, North Sea seafood, autumn game and aged cheeses.",
      de: "Stimmige Kombinationen zu belgischen Klassikern, Nordseefisch, Wild und gereiftem Käse.",
    },
  },
  horeca: {
    key: "horeca",
    label: {
      fr: "B2B & Horeca",
      nl: "B2B & Horeca",
      en: "Corporate & Horeca",
      de: "B2B & Gastronomie",
    },
    description: {
      fr: "Cadeaux d'affaires HTVA, cartes des vins et logistique directe depuis notre cave à Liedekerke.",
      nl: "Relatiegeschenken excl. btw, wijnkaarten en rechtstreekse levering vanuit Liedekerke.",
      en: "Excl. VAT corporate gifting, restaurant wine lists and direct logistics from Liedekerke.",
      de: "Netto-Firmengeschenke, Gastronomie-Weinkarten und direkte Logistik ab Liedekerke.",
    },
  },
};

export const WEVINO_BLOG_CATEGORY_LIST: BlogCategoryMeta[] = [
  WEVINO_BLOG_CATEGORIES.terroirs,
  WEVINO_BLOG_CATEGORIES.accords,
  WEVINO_BLOG_CATEGORIES.service,
  WEVINO_BLOG_CATEGORIES.horeca,
];

const JOURNAL_COVER_BY_SLUG: Record<string, string> = {
  "bordeaux-rive-gauche-vs-rive-droite": "/images/blog/journal-bordeaux-owc.webp",
  "meursault-chablis-bourgogne-blanc": "/images/blog/journal-bourgogne-blanc.webp",
  "carafage-et-temperature-service-vin": "/images/blog/journal-bordeaux-trio.webp",
  "barolo-vs-brunello-di-montalcino": "/images/blog/journal-festive-brunello.webp",
  "pourquoi-choisir-un-magnum": "/images/blog/journal-cellar-crates.webp",
  "accords-vins-et-cuisine-belge": "/images/blog/journal-accords-fromages.webp",
  "champagne-service-et-gastronomie": "/images/blog/journal-champagne-glass.webp",
  "sancerre-pouilly-fume-val-de-loire": "/images/blog/journal-sauternes-loire.webp",
  "chateauneuf-du-pape-vallee-du-rhone": "/images/blog/journal-bordeaux-trio.webp",
  "espagne-rioja-priorat-toro": "/images/blog/journal-bordeaux-owc.webp",
  "cadeaux-affaires-vin-belgique": "/images/blog/journal-cellar-crates.webp",
  "composer-une-cave-de-12-bouteilles": "/images/blog/journal-festive-brunello.webp",
  "bourgogne-rouge-cote-de-nuits-cote-chalonnaise": "/images/blog/journal-bordeaux-trio.webp",
  "millesimes-bordeaux-2018-2019-2020-2021-comparatif": "/images/blog/journal-bordeaux-owc.webp",
  "chianti-classico-gran-selezione-et-supertoscans": "/images/blog/journal-festive-brunello.webp",
  "vins-du-monde-napa-marlborough-mclaren-vale": "/images/blog/journal-bourgogne-blanc.webp",
  "terroirs-de-caractere-saumur-languedoc-pfalz": "/images/blog/journal-accords-fromages.webp",
  "sauternes-accords-mets-vins-foie-gras-roquefort": "/images/blog/journal-sauternes-loire.webp",
  "vins-et-gibier-accords-automne-hiver": "/images/blog/journal-bordeaux-trio.webp",
  "accords-vins-et-fromages-affines": "/images/blog/journal-accords-fromages.webp",
  "menu-fetes-accords-aperitif-au-dessert": "/images/blog/journal-festive-brunello.webp",
  "conserver-le-vin-sans-cave-appartement": "/images/blog/journal-cellar-crates.webp",
  "vins-bio-et-biodynamiques-comprendre-labels": "/images/blog/journal-sauternes-loire.webp",
  "lire-etiquette-vin-classements-et-vieux-millesimes": "/images/blog/journal-bordeaux-owc.webp",
  "carte-des-vins-restaurant-brasserie-belgique": "/images/blog/journal-champagne-glass.webp",
  "vin-mariage-evenement-entreprise-quantites": "/images/blog/journal-bourgogne-blanc.webp",
};

const JOURNAL_COVER_BY_CATEGORY: Record<BlogCategoryKey, string> = {
  terroirs: "/images/blog/journal-bordeaux-owc.webp",
  accords: "/images/blog/journal-sauternes-loire.webp",
  service: "/images/blog/journal-bordeaux-trio.webp",
  horeca: "/images/blog/journal-cellar-crates.webp",
};

export function getWeVinoJournalCoverImage(post: {
  slug: string;
  category: BlogCategoryKey;
}): string {
  return (
    JOURNAL_COVER_BY_SLUG[post.slug] ??
    JOURNAL_COVER_BY_CATEGORY[post.category] ??
    "/images/blog/journal-bordeaux-trio.webp"
  );
}
