import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { WEVINO_BLOG_CATEGORIES } from "@/lib/data/wevino-blog-meta";
import {
  getWeVinoBlogPostsServer,
  summarizeWeVinoBlogPosts,
} from "@/lib/wevino-catalog";
import { getWeVinoPublicConfig } from "@/lib/wevino-settings";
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
  const posts = await getWeVinoBlogPostsServer();
  const count = posts.length;

  const metaByLang: Record<
    WeVinoLang,
    { title: string; description: string; imageAlt: string }
  > = {
    fr: {
      title: "Le Journal WeVino | Terroirs, Cave & Gastronomie",
      description: `${count} guides et dossiers œnologiques WeVino : Bordeaux Rive Gauche vs Rive Droite, Bourgogne rouge & blanc, Barolo vs Brunello, Sauternes, gibier, fromages, conservation et HoReCa.`,
      imageAlt: "Le Journal WeVino | Cave et Grands Crus à Liedekerke",
    },
    nl: {
      title: "Le Journal WeVino | Terroirs, Wijnkelder & Gastronomie",
      description: `${count} diepgaande wijnartikelen van WeVino: Bordeaux, rode & witte Bourgondië, Barolo vs Brunello, Sauternes, wild, kazen, bewaring en Horeca.`,
      imageAlt: "Le Journal WeVino | Wijnkelder in Liedekerke",
    },
    en: {
      title: "Le Journal WeVino | Terroirs, Cellar Craft & Pairings",
      description: `${count} WeVino cellar essays covering Bordeaux vintages, red & white Burgundy, Barolo vs Brunello, Sauternes, game, cheeses, home storage and hospitality.`,
      imageAlt: "Le Journal WeVino | Wine Cellar in Liedekerke",
    },
    de: {
      title: "Le Journal WeVino | Terroirs, Kellerwissen & Kulinarik",
      description: `${count} fundierte WeVino-Beiträge über Bordeaux-Jahrgänge, roten & weißen Burgund, Barolo vs. Brunello, Sauternes, Wild, Käse, Lagerung und Gastronomie.`,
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
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: ["/images/wine/hero-cellar.jpg"],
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

  const [posts, biz] = await Promise.all([
    getWeVinoBlogPostsServer(),
    getWeVinoPublicConfig(),
  ]);
  const lang = normalizeLocale(locale);
  const canonicalUrl = buildLocaleUrl("/blog", lang);
  const homeUrl = buildLocaleUrl("/", lang) || biz.siteUrl || SITE_URL;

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
    numberOfItems: posts.length,
    itemListElement: posts.map((post, index) => ({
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
        articles={summarizeWeVinoBlogPosts(posts)}
        initialLocale={lang}
        categoriesMeta={WEVINO_BLOG_CATEGORIES}
      />
    </>
  );
}
