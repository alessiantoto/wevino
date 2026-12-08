import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import {
  WINE_GUIDES,
  WINE_GUIDE_SLUGS,
  getGuideBySlug,
  getGuideStats,
  type GuideLocale,
} from "@/lib/data/guides";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateProductListSchema,
} from "@/lib/schema";
import {
  buildLocaleAlternates,
  buildLocaleUrl,
  getOgLocale,
} from "@/lib/seo-alternates";
import { BRAND_NAME, FOUNDER_NAME, SITE_URL } from "@/lib/site-config";
import type { GuideCardData } from "@/components/guides/GuidesIndexClient";
import {
  GuideDetailClient,
  type GuideDetailData,
} from "@/components/guides/GuideDetailClient";

function normalizeLocale(locale: string): GuideLocale {
  if (locale === "nl" || locale === "en" || locale === "de" || locale === "fr") {
    return locale;
  }
  return "fr";
}

export const revalidate = 604800;
export const dynamicParams = true;

export function generateStaticParams() {
  // Pre-build primary Belgian locales (fr/nl) at deploy time; en/de build lazily via ISR (24h).
  return (["fr", "nl"] as const).flatMap((locale) =>
    WINE_GUIDE_SLUGS.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = normalizeLocale(locale);
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return {
      title:
        lang === "de"
          ? "Ratgeber nicht gefunden | WeVino"
          : lang === "nl"
          ? "Wijngids niet gevonden | WeVino"
          : lang === "en"
          ? "Guide not found | WeVino"
          : "Guide introuvable | WeVino",
    };
  }

  const title = `${guide.title[lang]} | WeVino`;
  const description = guide.metaDescription[lang];
  const path = `/guides/${guide.slug}`;
  const canonicalUrl = buildLocaleUrl(path, lang);

  return {
    title,
    description,
    alternates: buildLocaleAlternates(path, lang),
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "WeVino",
      type: "article",
      locale: getOgLocale(lang),
      images: [
        {
          url: "/images/wine/hero-cellar.jpg",
          width: 1200,
          height: 630,
          alt: `${guide.title[lang]} — WeVino`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/wine/hero-cellar.jpg"],
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const lang = normalizeLocale(locale);
  const stats = getGuideStats(guide);
  const path = `/guides/${guide.slug}`;
  const canonicalUrl = buildLocaleUrl(path, lang);
  const guidesUrl = buildLocaleUrl("/guides", lang);
  const homeUrl = buildLocaleUrl("/", lang) || SITE_URL;

  const guidesBreadcrumbLabel =
    lang === "de"
      ? "Weinratgeber"
      : lang === "nl"
      ? "Wijngidsen"
      : lang === "en"
      ? "Wine Guides"
      : "Guides";

  const guideData: GuideDetailData = {
    slug: guide.slug,
    category: guide.category,
    readingMinutes: guide.readingMinutes,
    updatedAt: guide.updatedAt,
    title: guide.title,
    subtitle: guide.subtitle,
    intro: guide.intro,
    sections: guide.sections,
    checklistTitle: guide.checklistTitle,
    checklist: guide.checklist,
    shopHref: guide.shopHref,
  };

  const siblingGuides: GuideCardData[] = WINE_GUIDES.filter(
    (g) => g.slug !== guide.slug
  ).map((g) => {
    const s = getGuideStats(g);
    return {
      slug: g.slug,
      category: g.category,
      readingMinutes: g.readingMinutes,
      title: g.title,
      subtitle: g.subtitle,
      shopHref: g.shopHref,
      totalCuvees: s.totalCuvees,
      totalBottles: s.totalBottles,
      minPriceIncl: s.minPriceIncl,
      minPriceExcl: s.minPriceExcl,
    };
  });

  const guideWordCount = [
    guide.intro[lang],
    ...guide.sections.flatMap((s) => [s.heading[lang], s.body[lang]]),
    ...guide.checklist.map((item) => item[lang]),
  ]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const articleSchema = generateArticleSchema({
    type: "Article",
    canonicalUrl,
    headline: guide.title[lang],
    description: guide.metaDescription[lang],
    imageUrl: `${SITE_URL}/images/wine/hero-cellar.jpg`,
    datePublished: guide.updatedAt,
    dateModified: guide.updatedAt,
    locale: lang,
    section: guide.category[lang],
    keywords: [guide.category[lang], "WeVino", BRAND_NAME],
    wordCount: guideWordCount,
    readingMinutes: guide.readingMinutes,
    authorName: FOUNDER_NAME,
    brandName: BRAND_NAME,
    siteUrl: SITE_URL,
  });

  const featuredGuideWines = stats.wines.slice(0, 12);
  const guideSchemas: Record<string, unknown>[] = [articleSchema];
  if (featuredGuideWines.length > 0) {
    guideSchemas.push(
      generateProductListSchema(featuredGuideWines, lang, {
        listId: `${canonicalUrl}#itemlist`,
        listName: guide.title[lang],
      })
    );
  }

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "WeVino", url: homeUrl },
    { name: guidesBreadcrumbLabel, url: guidesUrl },
    { name: guide.title[lang], url: canonicalUrl },
  ]);
  guideSchemas.push(breadcrumbSchema);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(guideSchemas).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />
      <GuideDetailClient
        initialLocale={lang}
        guide={guideData}
        wines={stats.wines}
        totalBottles={stats.totalBottles}
        siblingGuides={siblingGuides}
      />
    </>
  );
}
