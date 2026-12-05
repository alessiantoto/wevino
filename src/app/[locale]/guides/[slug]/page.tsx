import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import {
  WINE_GUIDES,
  WINE_GUIDE_SLUGS,
  getGuideBySlug,
  getGuideStats,
  type GuideLocale,
} from "@/lib/data/guides";
import { generateBreadcrumbSchema } from "@/lib/schema";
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

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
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

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": canonicalUrl,
    headline: guide.title[lang],
    description: guide.metaDescription[lang],
    datePublished: guide.updatedAt,
    dateModified: guide.updatedAt,
    inLanguage: lang,
    mainEntityOfPage: canonicalUrl,
    image: `${SITE_URL}/images/wine/hero-cellar.jpg`,
    author: {
      "@type": "Person",
      name: FOUNDER_NAME,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: BRAND_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/wevino-logo.jpg`,
      },
    },
  };

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "WeVino", url: homeUrl },
    { name: guidesBreadcrumbLabel, url: guidesUrl },
    { name: guide.title[lang], url: canonicalUrl },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([articleSchema, breadcrumbSchema]).replace(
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
