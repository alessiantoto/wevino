import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import {
  WEVINO_BLOG_CATEGORIES,
  WEVINO_BLOG_POSTS,
} from "@/lib/data/wevino-blog";
import { generateBreadcrumbSchema } from "@/lib/schema";
import {
  buildLocaleAlternates,
  buildLocaleUrl,
  getOgLocale,
} from "@/lib/seo-alternates";
import { SITE_URL } from "@/lib/site-config";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import { BlogClientView } from "./BlogClientView";

function normalizeLocale(locale: string): WeVinoLang {
  if (
    locale === "nl" ||
    locale === "en" ||
    locale === "de" ||
    locale === "fr"
  ) {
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
    WeVinoLang,
    { title: string; description: string; imageAlt: string }
  > = {
    fr: {
      title: "Le Journal WeVino | Terroirs, Cave & Gastronomie",
      description:
        "12 guides et dossiers œnologiques WeVino : Bordeaux Rive Gauche vs Rive Droite, Bourgogne blanc, Barolo vs Brunello, carafage, Magnums, accords belges et B2B.",
      imageAlt: "Le Journal WeVino | Cave et Grands Crus à Liedekerke",
    },
    nl: {
      title: "Le Journal WeVino | Terroirs, Wijnkelder & Gastronomie",
      description:
        "12 diepgaande wijnartikelen van WeVino: Bordeaux, Bourgondië, Barolo vs Brunello, karafferen, Magnums, Belgische foodpairing en relatiegeschenken.",
      imageAlt: "Le Journal WeVino | Wijnkelder in Liedekerke",
    },
    en: {
      title: "Le Journal WeVino | Terroirs, Cellar Craft & Pairings",
      description:
        "12 WeVino cellar essays covering Bordeaux, Burgundy, Barolo vs Brunello, decanting, Magnum aging, Belgian food pairings and corporate gifting.",
      imageAlt: "Le Journal WeVino | Wine Cellar in Liedekerke",
    },
    de: {
      title: "Le Journal WeVino | Terroirs, Kellerwissen & Kulinarik",
      description:
        "12 fundierte WeVino-Beiträge über Bordeaux, Burgund, Barolo vs. Brunello, Dekantieren, Magnumflaschen, belgische Küche und Firmengeschenke.",
      imageAlt: "Le Journal WeVino | Weinkeller in Liedekerke",
    },
  };

  const copy = metaByLang[lang];
  const canonicalUrl = buildLocaleUrl("/blog", lang);

  return {
    title: copy.title,
    description: copy.description,
    alternates: buildLocaleAlternates("/blog", lang),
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
  };
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const lang = normalizeLocale(locale);
  const canonicalUrl = buildLocaleUrl("/blog", lang);
  const homeUrl = buildLocaleUrl("/", lang) || SITE_URL;

  const homeLabel =
    lang === "de"
      ? "Startseite"
      : lang === "nl"
      ? "Home"
      : lang === "en"
      ? "Home"
      : "Accueil";

  const itemListId = `${canonicalUrl}#itemlist`;
  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonicalUrl,
    name: "Le Journal WeVino",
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
    name: "Le Journal WeVino",
    numberOfItems: WEVINO_BLOG_POSTS.length,
    itemListElement: WEVINO_BLOG_POSTS.map((post, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: buildLocaleUrl(`/blog/${post.slug}`, lang),
      name: post.title[lang],
    })),
  };

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: homeLabel, url: homeUrl },
    { name: "Le Journal WeVino", url: canonicalUrl },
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
      <BlogClientView
        articles={WEVINO_BLOG_POSTS}
        initialLocale={lang}
        categoriesMeta={WEVINO_BLOG_CATEGORIES}
      />
    </>
  );
}
