import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { WINE_REGIONS } from "@/lib/data/wines";
import {
  REGIONS_META,
  WINE_REGION_SLUGS,
  getRegionBySlug,
  getRegionStats,
  type RegionSlug,
} from "@/lib/data/regions";
import { generateBreadcrumbSchema } from "@/lib/schema";
import { isRealWineImage } from "@/lib/data/wine-media";
import { SITE_URL } from "@/lib/site-config";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import {
  RegionLandingClient,
  type OtherRegionCardData,
} from "@/components/vins/RegionLandingClient";

const SUPPORTED_LOCALES = ["fr", "nl", "en", "de"] as const;
type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const revalidate = 86400;
export const dynamicParams = false;

function normalizeLocale(locale: string): SupportedLocale {
  if (locale === "nl" || locale === "en" || locale === "de" || locale === "fr") {
    return locale;
  }
  return "fr";
}

function getRegionUrl(slug: RegionSlug, lang: SupportedLocale): string {
  if (lang === "fr") return `${SITE_URL}/vins/${slug}`;
  return `${SITE_URL}/${lang}/vins/${slug}`;
}

export function generateStaticParams() {
  const routingLocales = routing.locales.filter((l) =>
    (SUPPORTED_LOCALES as readonly string[]).includes(l)
  );
  const locales = routingLocales.length > 0 ? routingLocales : routing.locales;

  return locales.flatMap((locale) =>
    WINE_REGION_SLUGS.map((region) => ({ locale, region }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; region: string }>;
}): Promise<Metadata> {
  const { locale, region } = await params;
  const lang = normalizeLocale(locale);
  const regionMeta = getRegionBySlug(region);
  if (!regionMeta) {
    return {
      title:
        lang === "de"
          ? "Region nicht gefunden | WeVino"
          : lang === "nl"
          ? "Regio niet gevonden | WeVino"
          : lang === "en"
          ? "Region not found | WeVino"
          : "Région introuvable | WeVino",
    };
  }

  const stats = getRegionStats(regionMeta.region);
  const regionName = regionMeta.name[lang];
  const minPriceFormatted = stats.minPriceIncl.toFixed(2).replace(".", ",");
  const minPriceEn = stats.minPriceIncl.toFixed(2);

  const title =
    lang === "de"
      ? `${regionName} Weine — ${stats.totalCuvees} Cuvées auf Lager | WeVino`
      : lang === "nl"
      ? `${regionName} Wijnen — ${stats.totalCuvees} cuvées op voorraad | WeVino`
      : lang === "en"
      ? `${regionName} Wines — ${stats.totalCuvees} cuvées in stock | WeVino`
      : `Vins ${regionName} — ${stats.totalCuvees} cuvées en cave | WeVino`;

  const description =
    lang === "de"
      ? `Entdecken Sie ${stats.totalCuvees} ${regionName}-Cuvées (${stats.totalBottles} Flaschen ab Lager Liedekerke, ab €${minPriceFormatted} inkl. MwSt.). DPD-Versand in 22 EU-Länder (BE €12, gratis ≥ €250 nur Belgien · EU €29–€65) oder kostenlose Abholung.`
      : lang === "nl"
      ? `Ontdek ${stats.totalCuvees} ${regionName}-cuvées (${stats.totalBottles} flessen op voorraad in Liedekerke, vanaf €${minPriceFormatted} incl. btw). DPD-levering in 22 EU-landen (BE €12, gratis ≥ €250 enkel België · EU €29–€65) of gratis afhaling.`
      : lang === "en"
      ? `Explore ${stats.totalCuvees} ${regionName} cuvées (${stats.totalBottles} bottles in stock in Liedekerke, from €${minPriceEn} incl. VAT). DPD delivery across 22 EU countries (BE €12, free ≥ €250 Belgium only · EU €29–€65) or free cellar pickup.`
      : `Découvrez nos ${stats.totalCuvees} cuvées de ${regionName} (${stats.totalBottles} bouteilles en stock réel à Liedekerke, dès €${minPriceFormatted} TVAC). Livraison DPD dans 22 pays de l'UE (BE €12, offert ≥ €250 Belgique uniquement · UE €29–€65) ou retrait gratuit sur place.`;

  const canonicalUrl = getRegionUrl(regionMeta.slug, lang);
  const ogImage = regionMeta.image || "/images/wine/hero-cellar.jpg";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "fr-BE": getRegionUrl(regionMeta.slug, "fr"),
        "nl-BE": getRegionUrl(regionMeta.slug, "nl"),
        en: getRegionUrl(regionMeta.slug, "en"),
        "de-DE": getRegionUrl(regionMeta.slug, "de"),
        "x-default": getRegionUrl(regionMeta.slug, "fr"),
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "WeVino",
      type: "website",
      locale:
        lang === "de"
          ? "de_DE"
          : lang === "nl"
          ? "nl_BE"
          : lang === "en"
          ? "en_GB"
          : "fr_BE",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${regionName} — WeVino`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function RegionPage({
  params,
}: {
  params: Promise<{ locale: string; region: string }>;
}) {
  const { locale, region } = await params;
  setRequestLocale(locale);

  const regionMeta = getRegionBySlug(region);
  if (!regionMeta) {
    notFound();
  }

  const lang = normalizeLocale(locale);
  const stats = getRegionStats(regionMeta.region);
  const regionName = regionMeta.name[lang];
  const canonicalUrl = getRegionUrl(regionMeta.slug, lang);
  const localePathPrefix = lang === "fr" ? "" : `/${lang}`;

  const otherRegions: OtherRegionCardData[] = WINE_REGIONS.filter(
    (r) => r !== regionMeta.region
  ).map((r) => {
    const rStats = getRegionStats(r);
    return {
      meta: REGIONS_META[r],
      totalCuvees: rStats.totalCuvees,
      totalBottles: rStats.totalBottles,
      minPriceIncl: rStats.minPriceIncl,
      minPriceExcl: rStats.minPriceExcl,
    };
  });

  const itemListId = `${canonicalUrl}#itemlist`;

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": itemListId,
    name: `${regionName} — WeVino`,
    numberOfItems: stats.wines.length,
    itemListElement: stats.wines.map((wine, index) => {
      const vintageLabel = wine.vintage === "NV" ? "NV" : String(wine.vintage);
      const productUrl = `${SITE_URL}${localePathPrefix}/product/${wine.slug}`;
      const rawWineImg =
        wine.image && isRealWineImage(wine.image)
          ? wine.image
          : "/images/wine/hero-cellar.jpg";
      const wineImgUrl = rawWineImg.startsWith("http")
        ? rawWineImg
        : `${SITE_URL}${rawWineImg.startsWith("/") ? "" : "/"}${rawWineImg}`;
      const safeWineImgUrl = wineImgUrl.includes(" ") ? encodeURI(wineImgUrl) : wineImgUrl;
      return {
        "@type": "ListItem",
        position: index + 1,
        url: productUrl,
        name: `${wine.name} ${vintageLabel}`,
        item: {
          "@type": "Product",
          name: `${wine.name} ${vintageLabel}`,
          image: [safeWineImgUrl],
          url: productUrl,
          category: wine.region,
          brand: {
            "@type": "Brand",
            name: wine.producer,
          },
          offers: {
            "@type": "Offer",
            priceCurrency: "EUR",
            price: wine.priceInclVat.toFixed(2),
            availability:
              wine.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          },
        },
      };
    }),
  };

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonicalUrl,
    name: `${regionName} — WeVino`,
    description: regionMeta.intro[lang],
    url: canonicalUrl,
    inLanguage: lang,
    mainEntity: {
      "@id": itemListId,
    },
  };

  const caveLabel =
    lang === "de"
      ? "Weinkeller"
      : lang === "nl"
      ? "Kelder"
      : lang === "en"
      ? "Cellar"
      : "Cave";

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "WeVino", url: `${SITE_URL}${localePathPrefix}` || SITE_URL },
    { name: caveLabel, url: `${SITE_URL}${localePathPrefix}/shop` },
    { name: regionName, url: canonicalUrl },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            collectionPageSchema,
            itemListSchema,
            breadcrumbSchema,
          ]).replace(/</g, "\\u003c"),
        }}
      />
      <RegionLandingClient
        initialLocale={lang as WeVinoLang}
        regionMeta={regionMeta}
        stats={stats}
        otherRegions={otherRegions}
      />
    </>
  );
}
