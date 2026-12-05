import type { MetadataRoute } from "next";
import { getProductsServer as getProducts } from "@/app/actions/products";
import { WINE_REGIONS } from "@/lib/data/wines";
import { buildLocaleAlternates, buildLocaleUrl } from "@/lib/seo-alternates";

const LOCALES = ["fr", "nl", "en", "de"] as const;

const GUIDE_SLUGS = [
  "bordeaux-grands-crus",
  "bourgogne-terroirs",
  "champagne-guide",
  "conservation-cave-service",
  "piemont-toscane",
  "rhone-loire",
  "magnum-vieillissement",
  "cadeaux-affaires-horeca",
] as const;

const BLOG_SLUGS = [
  "bordeaux-rive-gauche-vs-rive-droite",
  "meursault-chablis-bourgogne-blanc",
  "carafage-et-temperature-service-vin",
  "barolo-vs-brunello-di-montalcino",
  "pourquoi-choisir-un-magnum",
  "accords-vins-et-cuisine-belge",
  "champagne-service-et-gastronomie",
  "sancerre-pouilly-fume-val-de-loire",
  "chateauneuf-du-pape-vallee-du-rhone",
  "espagne-rioja-priorat-toro",
  "cadeaux-affaires-vin-belgique",
  "composer-une-cave-de-12-bouteilles",
] as const;

function toRegionSlug(region: string): string {
  return region
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const defaultLastMod = new Date("2026-12-01");

  const regionRoutes = WINE_REGIONS.map((region) => ({
    path: `/vins/${toRegionSlug(region)}`,
    changeFrequency: "weekly" as const,
    priority: 0.9,
    lastModified: defaultLastMod,
  }));

  const guideRoutes = GUIDE_SLUGS.map((slug) => ({
    path: `/guides/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
    lastModified: defaultLastMod,
  }));

  const blogRoutes = BLOG_SLUGS.map((slug) => ({
    path: `/blog/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.75,
    lastModified: defaultLastMod,
  }));

  const staticRoutes = [
    { path: "", changeFrequency: "daily" as const, priority: 1.0, lastModified: defaultLastMod },
    { path: "/shop", changeFrequency: "daily" as const, priority: 0.95, lastModified: defaultLastMod },
    ...regionRoutes,
    { path: "/guides", changeFrequency: "weekly" as const, priority: 0.85, lastModified: defaultLastMod },
    ...guideRoutes,
    { path: "/blog", changeFrequency: "weekly" as const, priority: 0.8, lastModified: defaultLastMod },
    ...blogRoutes,
    { path: "/horeca", changeFrequency: "monthly" as const, priority: 0.85, lastModified: defaultLastMod },
    { path: "/about", changeFrequency: "monthly" as const, priority: 0.8, lastModified: defaultLastMod },
    { path: "/contact", changeFrequency: "monthly" as const, priority: 0.75, lastModified: defaultLastMod },
    { path: "/orders", changeFrequency: "monthly" as const, priority: 0.5, lastModified: defaultLastMod },
    { path: "/termeni-si-conditii", changeFrequency: "yearly" as const, priority: 0.4, lastModified: defaultLastMod },
    { path: "/politica-de-confidentialitate", changeFrequency: "yearly" as const, priority: 0.4, lastModified: defaultLastMod },
    { path: "/politica-cookie", changeFrequency: "yearly" as const, priority: 0.4, lastModified: defaultLastMod },
    { path: "/politica-de-retur", changeFrequency: "yearly" as const, priority: 0.5, lastModified: defaultLastMod },
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.flatMap((route) => {
    const languages = buildLocaleAlternates(route.path, "fr").languages;
    return LOCALES.map((locale) => ({
      url: buildLocaleUrl(route.path, locale),
      lastModified: route.lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: { languages },
    }));
  });

  try {
    const products = await getProducts();

    for (const product of products) {
      if (product.is_active) {
        const updatedAt = (product as unknown as { updated_at?: string }).updated_at;
        const lastModified = updatedAt ? new Date(updatedAt) : defaultLastMod;
        const productPath = `/product/${product.slug}`;
        const languages = buildLocaleAlternates(productPath, "fr").languages;

        for (const locale of LOCALES) {
          entries.push({
            url: buildLocaleUrl(productPath, locale),
            lastModified,
            changeFrequency: "weekly" as const,
            priority: 0.85,
            alternates: { languages },
          });
        }
      }
    }
  } catch (error) {
    console.error("Failed to fetch products for sitemap:", error);
  }

  return entries;
}
