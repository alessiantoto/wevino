import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getProductsServer } from "@/app/actions/products";
import { getRegionBySlug, WINE_REGION_SLUGS } from "@/lib/data/regions";
import { WINE_GUIDES } from "@/lib/data/guides";
import { getWeVinoJournalCoverImage } from "@/lib/data/wevino-blog-meta";
import { isRealWineImage } from "@/lib/data/wine-media";
import { getWeVinoBlogPostsServer } from "@/lib/wevino-catalog";
import { SITE_URL } from "@/lib/site-config";

function toAbsoluteSitemapImage(src?: string | null): string | null {
  if (!src || typeof src !== "string") return null;
  const trimmed = src.trim();
  if (!trimmed) return null;
  const abs = trimmed.startsWith("http")
    ? trimmed
    : `${SITE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
  return abs.includes(" ") ? encodeURI(abs) : abs;
}

const STATIC_PATHS = [
  { path: "", changeFrequency: "daily" as const, priority: 1.0 },
  { path: "/shop", changeFrequency: "daily" as const, priority: 0.9 },
  { path: "/blog", changeFrequency: "weekly" as const, priority: 0.8 },
  { path: "/guides", changeFrequency: "weekly" as const, priority: 0.8 },
  { path: "/about", changeFrequency: "monthly" as const, priority: 0.7 },
  { path: "/horeca", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly" as const, priority: 0.7 },
  { path: "/termeni-si-conditii", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/politica-de-confidentialitate", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/politica-de-retur", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/politica-cookie", changeFrequency: "yearly" as const, priority: 0.3 },
];

function buildLocaleUrls(path: string): Record<string, string> {
  const cleanPath = path === "/" ? "" : path;
  return {
    "fr-BE": `${SITE_URL}${cleanPath}`,
    "nl-BE": `${SITE_URL}/nl${cleanPath}`,
    en: `${SITE_URL}/en${cleanPath}`,
    "de-DE": `${SITE_URL}/de${cleanPath}`,
    "x-default": `${SITE_URL}${cleanPath}`,
  };
}

function getEntryUrl(locale: string, path: string): string {
  const cleanPath = path === "/" ? "" : path;
  if (locale === "fr") {
    return `${SITE_URL}${cleanPath}`;
  }
  return `${SITE_URL}/${locale}${cleanPath}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_PATHS) {
    const languages = buildLocaleUrls(route.path);
    const routeImages =
      route.path === "" || route.path === "/shop"
        ? [`${SITE_URL}/images/wine/hero-cellar.jpg`]
        : route.path === "/about"
        ? [`${SITE_URL}/images/wine/cellar-crates.jpg`]
        : route.path === "/horeca"
        ? [`${SITE_URL}/images/wine/vineyard-tasting.jpg`]
        : undefined;
    for (const locale of routing.locales) {
      entries.push({
        url: getEntryUrl(locale, route.path),
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: { languages },
        ...(routeImages ? { images: routeImages } : {}),
      });
    }
  }

  for (const regionSlug of WINE_REGION_SLUGS) {
    const regionPath = `/vins/${regionSlug}`;
    const languages = buildLocaleUrls(regionPath);
    const regionMeta = getRegionBySlug(regionSlug);
    const regionImg = toAbsoluteSitemapImage(regionMeta?.image);
    for (const locale of routing.locales) {
      entries.push({
        url: getEntryUrl(locale, regionPath),
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.85,
        alternates: { languages },
        ...(regionImg ? { images: [regionImg] } : {}),
      });
    }
  }

  for (const guide of WINE_GUIDES) {
    const guidePath = `/guides/${guide.slug}`;
    const languages = buildLocaleUrls(guidePath);
    const updated = guide.updatedAt ? new Date(guide.updatedAt) : now;
    for (const locale of routing.locales) {
      entries.push({
        url: getEntryUrl(locale, guidePath),
        lastModified: Number.isNaN(updated.getTime()) ? new Date("2026-04-01") : updated,
        changeFrequency: "monthly",
        priority: 0.75,
        alternates: { languages },
        images: [`${SITE_URL}/images/wine/hero-cellar.jpg`],
      });
    }
  }

  try {
    const [products, posts] = await Promise.all([
      getProductsServer(),
      getWeVinoBlogPostsServer(),
    ]);

    for (const product of products || []) {
      if (!product?.slug || product.is_active === false) continue;
      const productPath = `/product/${product.slug}`;
      const languages = buildLocaleUrls(productPath);
      const record = product as unknown as Record<string, unknown>;
      const updated = record.updated_at || record.created_at;
      const lastMod = typeof updated === "string" ? new Date(updated) : now;
      const rawImgs = [
        record.main_image,
        record.image,
        ...(Array.isArray(record.images) ? record.images : []),
      ];
      const productImages = Array.from(
        new Set(
          rawImgs
            .filter((img): img is string => typeof img === "string" && isRealWineImage(img))
            .map((img) => toAbsoluteSitemapImage(img))
            .filter((img): img is string => Boolean(img))
        )
      );
      for (const locale of routing.locales) {
        entries.push({
          url: getEntryUrl(locale, productPath),
          lastModified: Number.isNaN(lastMod.getTime()) ? now : lastMod,
          changeFrequency: "weekly",
          priority: 0.8,
          alternates: { languages },
          ...(productImages.length > 0 ? { images: productImages } : {}),
        });
      }
    }

    for (const post of posts || []) {
      if (!post?.slug) continue;
      const postPath = `/blog/${post.slug}`;
      const languages = buildLocaleUrls(postPath);
      const lastMod = post.rawDate ? new Date(post.rawDate) : now;
      const coverUrl = toAbsoluteSitemapImage(getWeVinoJournalCoverImage(post));
      for (const locale of routing.locales) {
        entries.push({
          url: getEntryUrl(locale, postPath),
          lastModified: Number.isNaN(lastMod.getTime()) ? now : lastMod,
          changeFrequency: "monthly",
          priority: 0.7,
          alternates: { languages },
          ...(coverUrl ? { images: [coverUrl] } : {}),
        });
      }
    }
  } catch (err) {
    console.error("[Sitemap] Error loading dynamic entries:", err);
  }

  return entries;
}
