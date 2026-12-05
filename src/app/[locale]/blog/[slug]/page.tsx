import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link, routing } from "@/i18n/routing";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  MessageCircle,
  Wine,
} from "lucide-react";
import {
  WEVINO_BLOG_CATEGORIES,
  WEVINO_BLOG_POSTS,
  WEVINO_BLOG_SLUGS,
  getRelatedWeVinoBlogs,
  getWeVinoBlogBySlug,
} from "@/lib/data/wevino-blog";
import { WEVINO_WINES, type WineEntry } from "@/lib/data/wines";
import { WINE_GUIDES } from "@/lib/data/guides";
import { calcReadTime, extractFaqs } from "@/lib/blog-utils";
import { generateBreadcrumbSchema, generateFAQSchema } from "@/lib/schema";
import {
  buildLocaleAlternates,
  buildLocaleUrl,
  getOgLocale,
} from "@/lib/seo-alternates";
import {
  BRAND_NAME,
  FOUNDER_NAME,
  SITE_URL,
  WHATSAPP_NUMBER,
} from "@/lib/site-config";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import { ArticleBody, type EmbedGuide } from "@/components/blog/ArticleBody";
import { BlogShareBar } from "@/components/blog/BlogShareBar";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";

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
  return routing.locales.flatMap((locale) =>
    WEVINO_BLOG_SLUGS.map((slug) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = normalizeLocale(locale);
  const post = getWeVinoBlogBySlug(slug);

  if (!post) {
    return {
      title:
        lang === "de"
          ? "Artikel nicht gefunden | Le Journal WeVino"
          : lang === "nl"
          ? "Artikel niet gevonden | Le Journal WeVino"
          : lang === "en"
          ? "Article not found | Le Journal WeVino"
          : "Article introuvable | Le Journal WeVino",
    };
  }

  const title = `${post.title[lang]} | Le Journal WeVino`;
  const description = post.excerpt[lang];
  const path = `/blog/${post.slug}`;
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
      publishedTime: post.rawDate,
      modifiedTime: post.rawDate,
      authors: [FOUNDER_NAME],
      locale: getOgLocale(lang),
      images: [
        {
          url: "/images/wine/hero-cellar.jpg",
          width: 1200,
          height: 630,
          alt: `${post.title[lang]} | WeVino`,
        },
      ],
    },
  };
}

const DETAIL_COPY: Record<
  WeVinoLang,
  {
    home: string;
    journal: string;
    backToJournal: string;
    authorLabel: string;
    relatedEyebrow: string;
    relatedTitle: string;
    allArticles: string;
    readArticle: string;
    conciergeEyebrow: string;
    conciergeTitle: string;
    conciergeBody: string;
    whatsappBtn: string;
    shopBtn: string;
    whatsappMsg: (title: string) => string;
  }
> = {
  fr: {
    home: "Accueil",
    journal: "Le Journal WeVino",
    backToJournal: "Tous les articles du Journal",
    authorLabel: "Par Jurgen De Weghe · Caviste WeVino depuis 2007",
    relatedEyebrow: "POURSUIVRE LA LECTURE",
    relatedTitle: "Autres dossiers recommandés",
    allArticles: "Voir tout le Journal",
    readArticle: "Lire l'article",
    conciergeEyebrow: "CONCIERGERIE CAVE · LIEDEKERKE",
    conciergeTitle: "Besoin d'un conseil sommelier ou d'une caisse sur mesure ?",
    conciergeBody:
      "Échangez directement avec Jurgen De Weghe pour composer votre cave, préparer un accord gastronomique ou obtenir un devis HTVA pour votre restaurant ou entreprise.",
    whatsappBtn: "Conseil WhatsApp",
    shopBtn: "Explorer la cave",
    whatsappMsg: (title) =>
      `Bonjour Jurgen, je viens de lire "${title}" dans Le Journal WeVino et souhaiterais un conseil personnalisé.`,
  },
  nl: {
    home: "Home",
    journal: "Le Journal WeVino",
    backToJournal: "Alle artikelen in het Journaal",
    authorLabel: "Door Jurgen De Weghe · Wijnhandelaar sinds 2007",
    relatedEyebrow: "VERDER LEZEN",
    relatedTitle: "Andere aanbevolen wijndossiers",
    allArticles: "Bekijk het volledige Journaal",
    readArticle: "Lees het artikel",
    conciergeEyebrow: "WIJNADVIES · LIEDEKERKE",
    conciergeTitle: "Persoonlijk advies of een kist op maat nodig?",
    conciergeBody:
      "Contacteer Jurgen De Weghe rechtstreeks voor kelderopbouw, menucombinaties of een offerte excl. btw voor uw horecazaak of bedrijf.",
    whatsappBtn: "Vraag via WhatsApp",
    shopBtn: "Bekijk de wijnkaart",
    whatsappMsg: (title) =>
      `Dag Jurgen, ik las net "${title}" in Le Journal WeVino en wil graag persoonlijk advies.`,
  },
  en: {
    home: "Home",
    journal: "Le Journal WeVino",
    backToJournal: "All Journal articles",
    authorLabel: "By Jurgen De Weghe · WeVino Cellar since 2007",
    relatedEyebrow: "KEEP READING",
    relatedTitle: "More guides from our cellar",
    allArticles: "View full Journal",
    readArticle: "Read article",
    conciergeEyebrow: "CELLAR CONCIERGE · LIEDEKERKE",
    conciergeTitle: "Looking for tailored advice or a curated case?",
    conciergeBody:
      "Speak directly with Jurgen De Weghe for food pairings, private cellar curation, or excl. VAT quotes for restaurants and corporate gifting.",
    whatsappBtn: "Ask via WhatsApp",
    shopBtn: "Explore the cellar",
    whatsappMsg: (title) =>
      `Hello Jurgen, I just read "${title}" in Le Journal WeVino and would appreciate a recommendation.`,
  },
  de: {
    home: "Startseite",
    journal: "Le Journal WeVino",
    backToJournal: "Alle Beiträge im Journal",
    authorLabel: "Von Jurgen De Weghe · WeVino seit 2007",
    relatedEyebrow: "WEITERLESEN",
    relatedTitle: "Weitere empfohlene Weindossiers",
    allArticles: "Gesamtes Journal ansehen",
    readArticle: "Artikel lesen",
    conciergeEyebrow: "SOMMELIER-BERATUNG · LIEDEKERKE",
    conciergeTitle: "Persönliche Empfehlung oder individuelle Kiste gewünscht?",
    conciergeBody:
      "Sprechen Sie direkt mit Jurgen De Weghe für Speisebegleitungen, Kelleraufbau oder Netto-Angebote für Gastronomie und Unternehmen.",
    whatsappBtn: "WhatsApp-Beratung",
    shopBtn: "Weinkeller entdecken",
    whatsappMsg: (title) =>
      `Guten Tag Jurgen, ich habe gerade "${title}" in Le Journal WeVino gelesen und wünsche eine Empfehlung.`,
  },
};

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const post = getWeVinoBlogBySlug(slug);
  if (!post) {
    notFound();
  }

  const lang = normalizeLocale(locale);
  const copy = DETAIL_COPY[lang];
  const categoryMeta = WEVINO_BLOG_CATEGORIES[post.category];
  const contentHtml = post.content[lang];
  const readTime = calcReadTime(contentHtml);
  const faqs = extractFaqs(contentHtml);

  const relatedPosts = getRelatedWeVinoBlogs(post);
  const otherPosts = WEVINO_BLOG_POSTS.filter(
    (p) => p.slug !== post.slug && !relatedPosts.some((r) => r.slug === p.slug)
  );
  const orderedGuidePool = [...relatedPosts, ...otherPosts];

  const embedGuides: EmbedGuide[] = [
    ...orderedGuidePool.map((p) => ({
      slug: p.slug,
      href: `/blog/${p.slug}`,
      title: p.title[lang],
      category: WEVINO_BLOG_CATEGORIES[p.category].label[lang],
      readTime: calcReadTime(p.content[lang]),
    })),
    ...WINE_GUIDES.map((g) => ({
      slug: g.slug,
      href: `/guides/${g.slug}`,
      title: g.title[lang],
      category: g.category[lang],
      readTime: `${g.readingMinutes} min`,
    })),
  ];

  const wineBySlug = new Map(WEVINO_WINES.map((w) => [w.slug, w]));
  const featuredWines = post.featuredSlugs
    .map((s) => wineBySlug.get(s))
    .filter((w): w is WineEntry => Boolean(w))
    .slice(0, 4);

  const path = `/blog/${post.slug}`;
  const canonicalUrl = buildLocaleUrl(path, lang);
  const journalUrl = buildLocaleUrl("/blog", lang);
  const homeUrl = buildLocaleUrl("/", lang) || SITE_URL;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": canonicalUrl,
    headline: post.title[lang],
    description: post.excerpt[lang],
    datePublished: post.rawDate,
    dateModified: post.rawDate,
    inLanguage: lang,
    articleSection: categoryMeta.label[lang],
    keywords: [post.regionTag, categoryMeta.label[lang], "WeVino"],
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
    { name: copy.home, url: homeUrl },
    { name: copy.journal, url: journalUrl },
    { name: post.title[lang], url: canonicalUrl },
  ]);

  const schemas: Record<string, unknown>[] = [articleSchema, breadcrumbSchema];
  if (faqs.length > 0) {
    schemas.push(generateFAQSchema(faqs));
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6F0] relative z-10 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemas).replace(/</g, "\\u003c"),
        }}
      />

      {/* Editorial Article Header */}
      <section className="pt-4 sm:pt-7 pb-6 sm:pb-9 bg-[#FAF6F0] border-b border-[#5E1724]/12">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-widest text-[#66585B] mb-4 min-w-0"
          >
            <Link
              href="/"
              className="hover:text-[#5E1724] transition-colors shrink-0"
            >
              {copy.home}
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <Link
              href="/blog"
              className="hover:text-[#5E1724] transition-colors shrink-0"
            >
              {copy.journal}
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <span className="text-[#5E1724] truncate">{post.title[lang]}</span>
          </nav>

          <div className="space-y-3.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#785719]">
              {categoryMeta.label[lang]} · {post.regionTag} · {readTime} · {post.date}
            </p>

            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] tracking-tight leading-[1.08]">
              {post.title[lang]}
            </h1>

            <p className="text-base sm:text-lg text-[#3D3134] font-medium leading-relaxed">
              {post.excerpt[lang]}
            </p>

            <div className="pt-4 border-t border-[#5E1724]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs font-bold text-[#5E1724]">
                {copy.authorLabel}
              </p>
              <BlogShareBar
                title={post.title[lang]}
                slug={post.slug}
                initialLocale={lang}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Content */}
      <article className="container mx-auto px-4 md:px-8 max-w-4xl pt-7 sm:pt-10">
        {/* Featured Bottles Strip */}
        {featuredWines.length > 0 && (
          <div className="mb-8 rounded-xl bg-white border border-[#5E1724]/12 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#785719] flex items-center gap-1.5">
                <Wine className="w-3.5 h-3.5 text-[#5E1724]" />
                <span>{post.regionTag}</span>
              </span>
              <Link
                href="/shop"
                className="text-[11px] font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline inline-flex items-center gap-1 no-underline"
              >
                <span>{copy.shopBtn}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {featuredWines.map((wine) => (
                <Link
                  key={wine.slug}
                  href={`/product/${wine.slug}`}
                  className="group flex items-center gap-2.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE6D8] border border-[#5E1724]/10 hover:border-[#C8A253] p-2.5 transition-colors no-underline"
                >
                  <div className="h-12 w-8 shrink-0">
                    <WineBottleVisual
                      name={wine.name}
                      region={wine.region}
                      appellation={wine.appellation}
                      vintage={wine.vintage}
                      color={wine.color}
                      format={wine.format}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-editorial text-xs font-bold text-[#190D10] group-hover:text-[#5E1724] line-clamp-1">
                      {wine.name}
                    </p>
                    <p className="text-[10px] font-semibold text-[#785719] truncate">
                      {wine.appellation} · {String(wine.vintage)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Rich ArticleBody */}
        <ArticleBody
          content={contentHtml}
          relatedGuides={embedGuides}
          showToc={true}
          initialLocale={lang}
        />

        {/* Bottom Share & Back Navigation */}
        <div className="mt-10 pt-6 border-t border-[#E6DDD0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{copy.backToJournal}</span>
          </Link>

          <BlogShareBar
            title={post.title[lang]}
            slug={post.slug}
            initialLocale={lang}
          />
        </div>

        {/* Bottom Concierge / Shop Strip */}
        <section className="mt-10 rounded-xl bg-[#4B121D] text-[#FAF6F0] p-6 sm:p-8 border border-[#C8A253]/25">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#DFC078]">
                {copy.conciergeEyebrow}
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
                {copy.conciergeTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#FAF6F0]/80 leading-relaxed">
                {copy.conciergeBody}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  copy.whatsappMsg(post.title[lang])
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0B6B5F] hover:bg-[#08544B] text-white text-xs font-bold uppercase tracking-wider transition-colors no-underline"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{copy.whatsappBtn}</span>
              </a>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C8A253] hover:bg-[#DFC078] text-[#140609] text-xs font-extrabold uppercase tracking-wider transition-colors no-underline"
              >
                <span>{copy.shopBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Related Articles Grid */}
        {relatedPosts.length > 0 && (
          <section className="mt-12 pt-8 border-t border-[#5E1724]/12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#785719] mb-1">
                  {copy.relatedEyebrow}
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
                  {copy.relatedTitle}
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline no-underline"
              >
                <span>{copy.allArticles}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/blog/${rel.slug}`}
                  className="group rounded-xl bg-white border border-[#5E1724]/12 hover:border-[#C8A253] p-5 transition-colors flex flex-col justify-between gap-3 no-underline"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider text-[#785719]">
                      <span>{WEVINO_BLOG_CATEGORIES[rel.category].label[lang]}</span>
                      <span>{calcReadTime(rel.content[lang])}</span>
                    </div>
                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#190D10] group-hover:text-[#5E1724] leading-snug line-clamp-2 transition-colors">
                      {rel.title[lang]}
                    </h3>
                    <p className="text-xs text-[#66585B] line-clamp-2">
                      {rel.excerpt[lang]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#5E1724]/10">
                    <span className="text-[11px] font-bold text-[#5E1724]">
                      {rel.regionTag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5E1724] group-hover:underline">
                      <span>{copy.readArticle}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
