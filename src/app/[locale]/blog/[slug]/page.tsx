import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import {
  ArrowLeft,
  ArrowRight,
  Wine,
} from "lucide-react";
import {
  WEVINO_BLOG_CATEGORIES,
  WEVINO_BLOG_SLUGS,
} from "@/lib/data/wevino-blog";
import { getWeVinoJournalCoverImage } from "@/lib/data/wevino-blog-meta";
import { type WineEntry } from "@/lib/data/wines";
import {
  getWeVinoBlogBySlugServer,
  getWeVinoBlogPostsServer,
  getWeVinoRelatedBlogsServer,
  getWeVinoWinesServer,
} from "@/lib/wevino-catalog";
import { getWeVinoPublicConfig } from "@/lib/wevino-settings";
import { WINE_GUIDES } from "@/lib/data/guides";
import { calcReadTime, extractFaqs } from "@/lib/blog-utils";
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
} from "@/lib/schema";
import {
  buildLocaleAlternates,
  buildLocaleUrl,
  getOgLocale,
} from "@/lib/seo-alternates";
import {
  BRAND_NAME,
  FOUNDER_NAME,
  SITE_URL,
} from "@/lib/site-config";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import { ArticleBody, type EmbedGuide } from "@/components/blog/ArticleBody";
import { BlogShareBar } from "@/components/blog/BlogShareBar";
import { isRealWineImage } from "@/lib/data/wine-media";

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

export const revalidate = 604800;
export const dynamicParams = true;

export function generateStaticParams() {
  // Pre-build primary Belgian locales (fr/nl) at deploy time; en/de build lazily via ISR (24h).
  return (["fr", "nl"] as const).flatMap((locale) =>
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
  const post = await getWeVinoBlogBySlugServer(slug);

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

  const coverImage = getWeVinoJournalCoverImage(post);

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
          url: coverImage,
          width: 1200,
          height: 750,
          alt: `${post.title[lang]} | WeVino`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [coverImage],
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
    contactBtn: string;
    shopBtn: string;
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
      "Échangez avec notre équipe WeVino via notre formulaire de contact pour composer votre cave, préparer un accord gastronomique ou obtenir un devis HTVA pour votre restaurant ou entreprise.",
    contactBtn: "Formulaire de contact",
    shopBtn: "Explorer la cave",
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
      "Neem contact op met ons WeVino-team via ons contactformulier voor kelderopbouw, menucombinaties of een offerte excl. btw voor uw horecazaak of bedrijf.",
    contactBtn: "Contactformulier",
    shopBtn: "Bekijk de wijnkaart",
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
      "Reach out to our WeVino cellar team via our inquiry form for food pairings, private cellar curation, or excl. VAT quotes for restaurants and corporate gifting.",
    contactBtn: "Contact form",
    shopBtn: "Explore the cellar",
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
      "Wenden Sie sich über unser Kontaktformular an unser WeVino-Team für Speisebegleitungen, Kelleraufbau oder Netto-Angebote für Gastronomie und Unternehmen.",
    contactBtn: "Kontaktformular",
    shopBtn: "Weinkeller entdecken",
  },
};

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [post, allPosts, relatedPosts, allWines, biz] = await Promise.all([
    getWeVinoBlogBySlugServer(slug),
    getWeVinoBlogPostsServer(),
    getWeVinoRelatedBlogsServer(slug, 3),
    getWeVinoWinesServer(),
    getWeVinoPublicConfig(),
  ]);
  if (!post) {
    notFound();
  }

  const lang = normalizeLocale(locale);
  const copy = DETAIL_COPY[lang];
  const categoryMeta = WEVINO_BLOG_CATEGORIES[post.category];
  const contentHtml = post.content[lang];
  const readTime = calcReadTime(contentHtml);
  const faqs = extractFaqs(contentHtml);

  const otherPosts = allPosts.filter(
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

  const wineBySlug = new Map(allWines.map((w) => [w.slug, w]));
  const featuredWines = post.featuredSlugs
    .map((s) => wineBySlug.get(s))
    .filter(
      (w): w is WineEntry & { image: string } =>
        Boolean(w && w.image && isRealWineImage(w.image))
    )
    .slice(0, 4);

  const path = `/blog/${post.slug}`;
  const canonicalUrl = buildLocaleUrl(path, lang);
  const journalUrl = buildLocaleUrl("/blog", lang);
  const homeUrl = buildLocaleUrl("/", lang) || biz.siteUrl || SITE_URL;

  const coverImage = getWeVinoJournalCoverImage(post);
  const plainWords = contentHtml
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutesNum = parseInt(readTime, 10) || undefined;
  const siteBase = biz.siteUrl || SITE_URL;

  const articleSchema = generateArticleSchema({
    type: "BlogPosting",
    canonicalUrl,
    headline: post.title[lang],
    description: post.excerpt[lang],
    imageUrl: `${siteBase}${coverImage}`,
    datePublished: post.rawDate,
    dateModified: post.rawDate,
    locale: lang,
    section: categoryMeta.label[lang],
    keywords: [post.regionTag, categoryMeta.label[lang], biz.brandName || BRAND_NAME],
    wordCount: plainWords,
    readingMinutes: readingMinutesNum,
    authorName: biz.founderName || FOUNDER_NAME,
    brandName: biz.brandName || BRAND_NAME,
    siteUrl: siteBase,
  });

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
    <div className="flex flex-col min-h-screen bg-[#FAF6F0] relative z-10 pb-16 sm:pb-20 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemas).replace(/</g, "\\u003c"),
        }}
      />

      {/* Editorial Article Header (Clean, Zero Redundant Pills or Truncated Crumbs) */}
      <section className="pt-4 sm:pt-7 pb-5 sm:pb-8 bg-[#FAF6F0] border-b border-[#5E1724]/12">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 text-[11px] font-bold uppercase tracking-[0.13em]">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[#5E1724] hover:underline no-underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{copy.journal}</span>
            </Link>
            <span className="text-[#785719]">
              {post.regionTag} · {readTime}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="font-editorial text-[1.75rem] sm:text-4xl lg:text-[2.75rem] font-bold text-[#190D10] tracking-tight leading-[1.12]">
              {post.title[lang]}
            </h1>

            <p className="text-[15px] sm:text-lg text-[#3D3134] leading-relaxed max-w-3xl">
              {post.excerpt[lang]}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#66585B]">
              <span className="font-bold text-[#5E1724]">{copy.authorLabel}</span>
              <span>{categoryMeta.label[lang]} · {post.date}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Content */}
      <article className="container mx-auto px-4 md:px-8 max-w-4xl pt-5 sm:pt-8">
        {/* Full-Bleed Real-Bottle Editorial Cover */}
        <div className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[380px] w-full rounded-2xl overflow-hidden border border-[#5E1724]/15 bg-[#1C0B0F] mb-6 sm:mb-8 shadow-xs">
          <Image
            src={coverImage}
            alt={post.title[lang]}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 896px"
            className="object-cover object-center"
          />
        </div>

        {/* Featured Bottles Strip (Clean 1-col mobile, 2-col desktop grid — zero clipping) */}
        {featuredWines.length > 0 && (
          <div className="mb-6 sm:mb-8 rounded-2xl bg-white border border-[#5E1724]/12 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#785719] flex items-center gap-1.5">
                <Wine className="w-3.5 h-3.5 text-[#5E1724]" />
                <span>{post.regionTag}</span>
              </span>
              <Link
                href="/shop"
                className="text-[11px] font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline inline-flex items-center gap-1 no-underline shrink-0"
              >
                <span>{copy.shopBtn}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {featuredWines.map((wine) => (
                <Link
                  key={wine.slug}
                  href={`/product/${wine.slug}`}
                  className="group flex items-center gap-3 rounded-xl bg-[#FAF6F0] hover:bg-[#EFE6D8] border border-[#5E1724]/10 hover:border-[#C8A253] p-2.5 sm:p-3 transition-colors no-underline"
                >
                  <div className="relative h-14 w-11 rounded-lg overflow-hidden border border-[#5E1724]/12 bg-[#ECE6DD] shrink-0">
                    <Image
                      src={wine.image}
                      alt={wine.name}
                      fill
                      sizes="56px"
                      className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-[14px] font-bold text-[#190D10] group-hover:text-[#5E1724] line-clamp-1 leading-snug">
                      {wine.name}
                    </p>
                    <p className="text-[11px] font-semibold text-[#785719] truncate mt-0.5">
                      {wine.appellation} · {String(wine.vintage)}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5E1724]/60 group-hover:text-[#5E1724] group-hover:translate-x-0.5 transition-all shrink-0" />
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
          hideTrailingShopCta={true}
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
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C8A253] hover:bg-[#DFC078] text-[#140609] text-xs font-extrabold uppercase tracking-wider transition-colors no-underline"
              >
                <span>{copy.shopBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-white/25 hover:border-[#C8A253] text-[#FAF6F0] text-xs font-bold uppercase tracking-wider transition-colors no-underline"
              >
                <span>{copy.contactBtn}</span>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/blog/${rel.slug}`}
                  className="group rounded-2xl bg-white border border-[#5E1724]/12 hover:border-[#C8A253] overflow-hidden transition-all flex flex-col no-underline shadow-2xs hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#1C0B0F] overflow-hidden">
                    <Image
                      src={getWeVinoJournalCoverImage(rel)}
                      alt={rel.title[lang]}
                      fill
                      sizes="(max-width: 640px) 100vw, 440px"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-[#5E1724] text-[10px] font-extrabold uppercase tracking-[0.12em] shadow-sm">
                      {WEVINO_BLOG_CATEGORIES[rel.category].label[lang]}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#785719]">
                        {rel.date} · {calcReadTime(rel.content[lang])}
                      </div>
                      <h3 className="font-editorial text-lg font-bold text-[#190D10] group-hover:text-[#5E1724] leading-snug line-clamp-2 transition-colors">
                        {rel.title[lang]}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#66585B] line-clamp-2">
                        {rel.excerpt[lang]}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#5E1724]/10">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5E1724] group-hover:underline">
                        <span>{copy.readArticle}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#7A6B6E]">
                        {rel.regionTag}
                      </span>
                    </div>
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
