import type { WeVinoLang } from "@/store/useWeVinoStore";
import { wevinoBlogPostsA } from "./wevino-blog-a";
import { WEVINO_BLOG_POSTS_B } from "./wevino-blog-b";
import { WEVINO_BLOG_POSTS_C } from "./wevino-blog-c";
import { WEVINO_BLOG_POSTS_D } from "./wevino-blog-d";
import type { BlogCategoryKey, WeVinoBlogPost } from "./wevino-blog-types";

export type { BlogCategoryKey, WeVinoBlogPost } from "./wevino-blog-types";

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

export const WEVINO_BLOG_A: WeVinoBlogPost[] = wevinoBlogPostsA;
export const WEVINO_BLOG_B: WeVinoBlogPost[] = WEVINO_BLOG_POSTS_B;
export const WEVINO_BLOG_C: WeVinoBlogPost[] = WEVINO_BLOG_POSTS_C;
export const WEVINO_BLOG_D: WeVinoBlogPost[] = WEVINO_BLOG_POSTS_D;

export const WEVINO_BLOG_POSTS: WeVinoBlogPost[] = [
  ...WEVINO_BLOG_A,
  ...WEVINO_BLOG_B,
  ...WEVINO_BLOG_C,
  ...WEVINO_BLOG_D,
].sort((a, b) => b.rawDate.localeCompare(a.rawDate));

export const WEVINO_BLOG_SLUGS: string[] = WEVINO_BLOG_POSTS.map(
  (post) => post.slug
);

export function getWeVinoBlogBySlug(slug: string): WeVinoBlogPost | undefined {
  const normalized = slug.toLowerCase().trim();
  return WEVINO_BLOG_POSTS.find((post) => post.slug === normalized);
}

export function getWeVinoBlogsByCategory(
  category: BlogCategoryKey | "all"
): WeVinoBlogPost[] {
  if (category === "all") return WEVINO_BLOG_POSTS;
  return WEVINO_BLOG_POSTS.filter((post) => post.category === category);
}

export function getRelatedWeVinoBlogs(post: WeVinoBlogPost): WeVinoBlogPost[] {
  return post.relatedSlugs
    .map((slug) => getWeVinoBlogBySlug(slug))
    .filter((item): item is WeVinoBlogPost => Boolean(item));
}
