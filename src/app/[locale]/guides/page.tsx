import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { WEVINO_WINES } from "@/lib/data/wines";
import {
  WINE_GUIDES,
  getGuideStats,
  type GuideLocale,
} from "@/lib/data/guides";
import { generateBreadcrumbSchema } from "@/lib/schema";
import {
  buildLocaleAlternates,
  buildLocaleUrl,
  getOgLocale,
} from "@/lib/seo-alternates";
import { SITE_URL } from "@/lib/site-config";
import {
  GuidesIndexClient,
  type GuideCardData,
} from "@/components/guides/GuidesIndexClient";

function normalizeLocale(locale: string): GuideLocale {
  if (locale === "nl" || locale === "en" || locale === "de" || locale === "fr") {
    return locale;
  }
  return "fr";
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = normalizeLocale(locale);

  const metaByLang: Record<
    GuideLocale,
    { title: string; description: string; imageAlt: string }
  > = {
    fr: {
      title: "Guides des Vins, Terroirs & Conservation en Cave | WeVino",
      description:
        "8 guides œnologiques WeVino : Bordeaux Grands Crus, Bourgogne, Champagne, conservation en cave, Piémont & Toscane, Rhône & Loire, Magnums et B2B / Horeca.",
      imageAlt: "Guides œnologiques et cave WeVino à Liedekerke",
    },
    nl: {
      title: "Wijngidsen, Terroirs & Kelderbewaring | WeVino",
      description:
        "8 inhoudelijke wijngidsen van WeVino: Bordeaux Grands Crus, Bourgondië, Champagne, kelderbewaring, Piemonte & Toscane, Rhône & Loire, Magnums en Horeca / B2B.",
      imageAlt: "WeVino Wijngidsen & Wijnkelder in Liedekerke",
    },
    en: {
      title: "Wine Guides, Terroirs & Cellar Conservation | WeVino",
      description:
        "8 WeVino wine guides covering Bordeaux, Burgundy, Champagne, cellar storage, Piedmont & Tuscany, Rhône & Loire, Magnums and Corporate / Horeca sourcing.",
      imageAlt: "WeVino Wine Guides & Cellar in Liedekerke",
    },
    de: {
      title: "Weinratgeber, Terroirs & Kellerlagerung | WeVino",
      description:
        "8 WeVino-Weinratgeber: Bordeaux Grands Crus, Burgund, Champagne, Kellerlagerung, Piemont & Toskana, Rhône & Loire, Magnumflaschen sowie B2B & Gastronomie.",
      imageAlt: "WeVino Weinratgeber & Weinkeller in Liedekerke",
    },
  };

  const copy = metaByLang[lang];
  const canonicalUrl = buildLocaleUrl("/guides", lang);

  return {
    title: copy.title,
    description: copy.description,
    alternates: buildLocaleAlternates("/guides", lang),
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: canonicalUrl,
      siteName: "WeVino",
      type: "website",
      locale: getOgLocale(lang),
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

export default async function GuidesIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const lang = normalizeLocale(locale);
  const canonicalUrl = buildLocaleUrl("/guides", lang);
  const homeUrl = buildLocaleUrl("/", lang) || SITE_URL;

  const guideCards: GuideCardData[] = WINE_GUIDES.map((guide) => {
    const stats = getGuideStats(guide);
    return {
      slug: guide.slug,
      category: guide.category,
      readingMinutes: guide.readingMinutes,
      title: guide.title,
      subtitle: guide.subtitle,
      shopHref: guide.shopHref,
      totalCuvees: stats.totalCuvees,
      totalBottles: stats.totalBottles,
      minPriceIncl: stats.minPriceIncl,
      minPriceExcl: stats.minPriceExcl,
    };
  });

  const totalCatalogCuvees = WEVINO_WINES.length;
  const totalCatalogBottles = WEVINO_WINES.reduce((sum, w) => sum + w.stock, 0);

  const breadcrumbName =
    lang === "de"
      ? "Weinratgeber"
      : lang === "nl"
      ? "Wijngidsen"
      : lang === "en"
      ? "Wine Guides"
      : "Guides";

  const itemListId = `${canonicalUrl}#itemlist`;
  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonicalUrl,
    name: `${breadcrumbName} — WeVino`,
    url: canonicalUrl,
    inLanguage: lang,
    mainEntity: {
      "@id": itemListId,
    },
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": itemListId,
    name: `${breadcrumbName} — WeVino`,
    numberOfItems: guideCards.length,
    itemListElement: guideCards.map((g, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: buildLocaleUrl(`/guides/${g.slug}`, lang),
      name: g.title[lang],
    })),
  };

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "WeVino", url: homeUrl },
    { name: breadcrumbName, url: canonicalUrl },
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
      <GuidesIndexClient
        initialLocale={lang}
        guides={guideCards}
        totalCatalogCuvees={totalCatalogCuvees}
        totalCatalogBottles={totalCatalogBottles}
      />
    </>
  );
}
