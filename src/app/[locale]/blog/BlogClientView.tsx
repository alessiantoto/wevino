"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/routing";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Wine,
} from "lucide-react";
import type {
  BlogCategoryKey,
  WeVinoBlogPost,
} from "@/lib/data/wevino-blog-types";
import type { BlogCategoryMeta } from "@/lib/data/wevino-blog";
import { WEVINO_WINES, type WineEntry } from "@/lib/data/wines";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";
import { calcReadTime } from "@/lib/blog-utils";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";

interface BlogClientViewProps {
  articles: WeVinoBlogPost[];
  initialLocale: WeVinoLang;
  categoriesMeta?: Record<BlogCategoryKey, BlogCategoryMeta>;
  initialPage?: number;
  initialCategory?: string;
}

type FilterCategory = "all" | BlogCategoryKey;
type SortOption = "recent" | "oldest";

const CATEGORY_ORDER: FilterCategory[] = [
  "all",
  "terroirs",
  "service",
  "accords",
  "horeca",
];

const SHORT_CATEGORY_LABELS: Record<
  FilterCategory,
  Record<WeVinoLang, string>
> = {
  all: { fr: "Tous", nl: "Alles", en: "All", de: "Alle" },
  terroirs: { fr: "Terroirs", nl: "Terroirs", en: "Terroirs", de: "Terroirs" },
  service: { fr: "Cave & Garde", nl: "Kelder & Service", en: "Cellar & Service", de: "Keller & Service" },
  accords: { fr: "Accords", nl: "Foodpairing", en: "Pairings", de: "Kulinarik" },
  horeca: { fr: "Horeca & B2B", nl: "Horeca & B2B", en: "Horeca & B2B", de: "Gastronomie & B2B" },
};

const JOURNAL_COPY: Record<
  WeVinoLang,
  {
    home: string;
    journalBreadcrumb: string;
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    articleSingular: string;
    articlePlural: string;
    sortRecent: string;
    sortOldest: string;
    readArticle: string;
    previous: string;
    next: string;
    pageOf: (page: number, total: number, count: number) => string;
    shopBannerTitle: string;
    shopBannerBtn: string;
    emptyState: string;
    resetFilter: string;
  }
> = {
  fr: {
    home: "Accueil",
    journalBreadcrumb: "Le Journal",
    titlePrefix: "Le Journal",
    titleAccent: "WeVino",
    subtitle:
      "Notes de cave, terroirs et accords rédigés à Liedekerke.",
    articleSingular: "dossier",
    articlePlural: "dossiers",
    sortRecent: "Récent",
    sortOldest: "Ancien",
    readArticle: "Lire",
    previous: "Précédent",
    next: "Suivant",
    pageOf: (page, total, count) =>
      `Page ${page} / ${total} · ${count} dossiers`,
    shopBannerTitle: "Découvrir les cuvées disponibles en cave",
    shopBannerBtn: "Voir la cave",
    emptyState: "Aucun article dans cette rubrique.",
    resetFilter: "Tous les articles",
  },
  nl: {
    home: "Home",
    journalBreadcrumb: "Het Journaal",
    titlePrefix: "Le Journal",
    titleAccent: "WeVino",
    subtitle:
      "Keldernotities, terroirs en foodpairing vanuit Liedekerke.",
    articleSingular: "artikel",
    articlePlural: "artikelen",
    sortRecent: "Recent",
    sortOldest: "Oudste",
    readArticle: "Lees",
    previous: "Vorige",
    next: "Volgende",
    pageOf: (page, total, count) =>
      `Pagina ${page} / ${total} · ${count} artikelen`,
    shopBannerTitle: "Ontdek de vermelde cuvées op onze wijnkaart",
    shopBannerBtn: "Bekijk de kelder",
    emptyState: "Geen artikelen in deze categorie.",
    resetFilter: "Alle artikelen",
  },
  en: {
    home: "Home",
    journalBreadcrumb: "The Journal",
    titlePrefix: "Le Journal",
    titleAccent: "WeVino",
    subtitle:
      "Cellar essays, terroir profiles and pairings from Liedekerke.",
    articleSingular: "essay",
    articlePlural: "essays",
    sortRecent: "Latest",
    sortOldest: "Oldest",
    readArticle: "Read",
    previous: "Previous",
    next: "Next",
    pageOf: (page, total, count) =>
      `Page ${page} / ${total} · ${count} essays`,
    shopBannerTitle: "Browse the bottles featured in our cellar",
    shopBannerBtn: "Explore the cellar",
    emptyState: "No articles in this category.",
    resetFilter: "All articles",
  },
  de: {
    home: "Startseite",
    journalBreadcrumb: "Das Journal",
    titlePrefix: "Le Journal",
    titleAccent: "WeVino",
    subtitle:
      "Kellerwissen, Terroirs und Speisebegleitung aus Liedekerke.",
    articleSingular: "Beitrag",
    articlePlural: "Beiträge",
    sortRecent: "Aktuell",
    sortOldest: "Älteste",
    readArticle: "Lesen",
    previous: "Zurück",
    next: "Weiter",
    pageOf: (page, total, count) =>
      `Seite ${page} / ${total} · ${count} Beiträge`,
    shopBannerTitle: "Die erwähnten Weine im Keller entdecken",
    shopBannerBtn: "Zum Weinkeller",
    emptyState: "Keine Beiträge in dieser Rubrik.",
    resetFilter: "Alle Beiträge",
  },
};

const ITEMS_PER_PAGE = 9;
const emptySubscribe = () => () => {};

function normalizeInitialCategory(cat?: string): FilterCategory {
  if (
    cat === "terroirs" ||
    cat === "service" ||
    cat === "accords" ||
    cat === "horeca"
  ) {
    return cat;
  }
  return "all";
}

export function BlogClientView({
  articles,
  initialLocale,
  categoriesMeta: _categoriesMeta,
  initialPage = 1,
  initialCategory,
}: BlogClientViewProps) {
  const storeLang = useWeVinoStore((s) => s.lang);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const lang: WeVinoLang = mounted ? storeLang : initialLocale;
  const copy = JOURNAL_COPY[lang] ?? JOURNAL_COPY.fr;

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>(() =>
    normalizeInitialCategory(initialCategory)
  );
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const gridTopRef = useRef<HTMLDivElement>(null);

  const wineBySlug = useMemo(
    () => new Map(WEVINO_WINES.map((w) => [w.slug, w])),
    []
  );

  const getCategoryLabel = (cat: FilterCategory): string =>
    SHORT_CATEGORY_LABELS[cat][lang];

  const getPageUrl = (page: number, cat?: FilterCategory) => {
    const categoryToUse = cat !== undefined ? cat : selectedCategory;
    const params = new URLSearchParams();
    if (page > 1) params.set("page", String(page));
    if (categoryToUse !== "all") params.set("category", categoryToUse);
    const qs = params.toString();
    return (qs ? `/blog?${qs}` : "/blog") as "/blog";
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      all: articles.length,
      terroirs: 0,
      service: 0,
      accords: 0,
      horeca: 0,
    };
    for (const art of articles) {
      if (art.category in counts) {
        counts[art.category] += 1;
      }
    }
    return counts;
  }, [articles]);

  const filteredAndSorted = useMemo(() => {
    const list = articles.filter((a) =>
      selectedCategory === "all" ? true : a.category === selectedCategory
    );

    return [...list].sort((a, b) => {
      const dateA = a.rawDate ? new Date(a.rawDate).getTime() : 0;
      const dateB = b.rawDate ? new Date(b.rawDate).getTime() : 0;
      return sortBy === "oldest" ? dateA - dateB : dateB - dateA;
    });
  }, [articles, selectedCategory, sortBy]);

  const showHeroCard =
    selectedCategory === "all" &&
    sortBy === "recent" &&
    currentPage === 1 &&
    filteredAndSorted.length > 0;

  const featuredPost = showHeroCard ? filteredAndSorted[0] : null;
  const gridSource = showHeroCard
    ? filteredAndSorted.slice(1)
    : filteredAndSorted;

  const totalPages = Math.max(
    1,
    Math.ceil(gridSource.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedArticles = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return gridSource.slice(start, start + ITEMS_PER_PAGE);
  }, [gridSource, safePage]);

  const visiblePages = useMemo<(number | string)[]>(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (safePage <= 3) {
      return [1, 2, 3, 4, "...", totalPages];
    }
    if (safePage >= totalPages - 2) {
      return [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [1, "...", safePage - 1, safePage, safePage + 1, "...", totalPages];
  }, [totalPages, safePage]);

  const handlePageChange = (newPage: number) => {
    if (newPage === safePage) return;
    setCurrentPage(newPage);
    if (gridTopRef.current) {
      const rect = gridTopRef.current.getBoundingClientRect();
      if (rect.top < -60) {
        window.scrollTo({
          top: window.scrollY + rect.top - 96,
          behavior: "smooth",
        });
      }
    }
  };

  const handleCategorySelect = (cat: FilterCategory) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const getPostWines = (post: WeVinoBlogPost, max: number): WineEntry[] =>
    post.featuredSlugs
      .map((s) => wineBySlug.get(s))
      .filter((w): w is WineEntry => Boolean(w))
      .slice(0, max);

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6F0] relative z-10 overflow-x-hidden selection:bg-[#5E1724] selection:text-white">
      {/* Compact Editorial Masthead */}
      <section className="pt-3 sm:pt-6 pb-4 sm:pb-6 border-b border-[#5E1724]/12">
        <div className="container mx-auto px-4 md:px-8 max-w-7xl">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#66585B] mb-2"
          >
            <Link href="/" className="hover:text-[#5E1724] transition-colors">
              {copy.home}
            </Link>
            <ChevronRight className="w-3 h-3 opacity-60" />
            <span className="text-[#5E1724]">{copy.journalBreadcrumb}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] tracking-tight leading-tight">
              {copy.titlePrefix}{" "}
              <span className="text-[#5E1724] italic">{copy.titleAccent}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#4A3D40] font-medium">
              {copy.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="flex-1 relative" ref={gridTopRef}>
        <div className="container mx-auto px-4 md:px-8 max-w-7xl pt-5 pb-20 md:py-8">
          {/* Single Sleek Category & Sort Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-7 pb-4 border-b border-[#5E1724]/12">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
              {CATEGORY_ORDER.map((cat) => {
                const count = categoryCounts[cat] || 0;
                const isActive = selectedCategory === cat;
                return (
                  <Link
                    key={cat}
                    href={getPageUrl(1, cat)}
                    onClick={(e) => {
                      e.preventDefault();
                      handleCategorySelect(cat);
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5 no-underline ${
                      isActive
                        ? "bg-[#5E1724] text-white border border-[#5E1724]"
                        : "bg-white text-[#2D2225] border border-[#5E1724]/15 hover:border-[#5E1724]/45 hover:text-[#5E1724]"
                    }`}
                  >
                    <span>{getCategoryLabel(cat)}</span>
                    <span
                      className={`font-mono text-[11px] ${
                        isActive ? "text-[#DFC078]" : "text-[#66585B]"
                      }`}
                    >
                      ({count})
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
              <span className="text-xs font-semibold text-[#66585B]">
                {filteredAndSorted.length}{" "}
                {filteredAndSorted.length === 1
                  ? copy.articleSingular
                  : copy.articlePlural}
              </span>

              <div className="inline-flex items-center bg-white border border-[#5E1724]/15 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSortBy("recent");
                    setCurrentPage(1);
                  }}
                  className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    sortBy === "recent"
                      ? "bg-[#EFE6D8] text-[#5E1724]"
                      : "text-[#4A3D40] hover:text-[#190D10]"
                  }`}
                >
                  {copy.sortRecent}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSortBy("oldest");
                    setCurrentPage(1);
                  }}
                  className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    sortBy === "oldest"
                      ? "bg-[#EFE6D8] text-[#5E1724]"
                      : "text-[#4A3D40] hover:text-[#190D10]"
                  }`}
                >
                  {copy.sortOldest}
                </button>
              </div>
            </div>
          </div>

          {/* Featured Lead Essay (Clean Editorial Frame, zero overlay clutter) */}
          {featuredPost && (
            <article className="mb-8 rounded-xl bg-white border border-[#5E1724]/15 hover:border-[#C8A253] overflow-hidden transition-colors grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-8 p-5 sm:p-8 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#785719]">
                    {getCategoryLabel(featuredPost.category)} · {featuredPost.regionTag} ·{" "}
                    {calcReadTime(featuredPost.content[lang])}
                  </p>

                  <Link href={`/blog/${featuredPost.slug}`} className="block group">
                    <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors leading-snug">
                      {featuredPost.title[lang]}
                    </h2>
                  </Link>

                  <p className="text-sm sm:text-base text-[#3D3134] leading-relaxed line-clamp-2">
                    {featuredPost.excerpt[lang]}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#5E1724]/10">
                  <span className="text-xs font-medium text-[#66585B]">
                    {featuredPost.date}
                  </span>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline no-underline"
                  >
                    <span>{copy.readArticle}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="hidden lg:flex lg:col-span-4 bg-[#F5EFE6] border-l border-[#5E1724]/10 p-6 items-center justify-center gap-4">
                {getPostWines(featuredPost, 3).map((wine) => (
                  <Link
                    key={wine.slug}
                    href={`/product/${wine.slug}`}
                    className="group flex flex-col items-center text-center gap-1.5 w-20 no-underline"
                  >
                    <div className="h-32 w-full flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1">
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
                    <span className="text-[11px] font-bold text-[#190D10] group-hover:text-[#5E1724] line-clamp-1">
                      {wine.appellation}
                    </span>
                  </Link>
                ))}
              </div>
            </article>
          )}

          {/* Clean Editorial Articles Grid */}
          {paginatedArticles.length === 0 && !featuredPost ? (
            <div className="rounded-xl bg-white border border-[#5E1724]/12 p-10 text-center space-y-4">
              <p className="font-editorial text-xl font-bold text-[#190D10]">
                {copy.emptyState}
              </p>
              <button
                type="button"
                onClick={() => handleCategorySelect("all")}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#5E1724] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                {copy.resetFilter}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
              {paginatedArticles.map((post) => {
                const postWines = getPostWines(post, 2);
                const readTime = calcReadTime(post.content[lang]);

                return (
                  <article
                    key={post.slug}
                    className="bg-white rounded-xl overflow-hidden border border-[#5E1724]/12 hover:border-[#C8A253] transition-colors flex flex-col group"
                  >
                    {/* Clean Minimal Bottle Stage (Zero floating pills covering bottles) */}
                    <Link
                      href={`/blog/${post.slug}`}
                      className="h-36 bg-[#F5EFE6] border-b border-[#5E1724]/10 px-6 flex items-center justify-center gap-4 overflow-hidden no-underline"
                    >
                      {postWines.length > 0 ? (
                        postWines.map((wine) => (
                          <div
                            key={wine.slug}
                            className="h-28 w-16 transition-transform duration-300 group-hover:scale-105"
                          >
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
                        ))
                      ) : (
                        <Wine className="w-8 h-8 text-[#5E1724]/50" />
                      )}
                    </Link>

                    {/* Crisp Metadata + 2-Line Title + 2-Line Excerpt */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#785719]">
                          {getCategoryLabel(post.category)} · {post.regionTag} · {readTime}
                        </p>

                        <Link
                          href={`/blog/${post.slug}`}
                          className="block no-underline"
                        >
                          <h2 className="font-editorial text-xl font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors leading-snug line-clamp-2">
                            {post.title[lang]}
                          </h2>
                        </Link>

                        <p className="text-xs sm:text-sm text-[#4A3D40] leading-relaxed line-clamp-2">
                          {post.excerpt[lang]}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#5E1724]/10 flex items-center justify-between text-xs">
                        <span className="text-[#66585B] font-medium">
                          {post.date}
                        </span>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-1 font-extrabold uppercase tracking-wider text-[#5E1724] group-hover:underline no-underline"
                        >
                          <span>{copy.readArticle}</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Classic 44px+ Accessible Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 pt-6 border-t border-[#5E1724]/12 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#66585B]">
                {copy.pageOf(safePage, totalPages, gridSource.length)}
              </span>

              <div className="flex items-center gap-1.5">
                <Link
                  href={getPageUrl(Math.max(1, safePage - 1))}
                  onClick={(e) => {
                    e.preventDefault();
                    if (safePage > 1) handlePageChange(safePage - 1);
                  }}
                  className={`h-11 px-3.5 rounded-lg border border-[#5E1724]/20 bg-white text-xs font-bold text-[#190D10] hover:border-[#5E1724] inline-flex items-center gap-1.5 transition-colors no-underline ${
                    safePage <= 1
                      ? "opacity-40 pointer-events-none"
                      : "cursor-pointer"
                  }`}
                >
                  <ChevronLeft size={14} />
                  <span>{copy.previous}</span>
                </Link>

                <div className="hidden sm:flex items-center gap-1">
                  {visiblePages.map((item, idx) => {
                    if (item === "...") {
                      return (
                        <span
                          key={`dots-${idx}`}
                          className="w-8 h-11 flex items-center justify-center text-xs font-bold text-[#66585B]"
                        >
                          …
                        </span>
                      );
                    }
                    const pNum = Number(item);
                    const isCurrent = pNum === safePage;
                    return (
                      <Link
                        key={pNum}
                        href={getPageUrl(pNum)}
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(pNum);
                        }}
                        className={`min-w-[44px] h-11 px-2.5 rounded-lg font-mono text-xs font-bold transition-colors flex items-center justify-center no-underline ${
                          isCurrent
                            ? "bg-[#5E1724] text-white cursor-default"
                            : "border border-[#5E1724]/15 bg-white text-[#190D10] hover:border-[#5E1724]"
                        }`}
                      >
                        {pNum}
                      </Link>
                    );
                  })}
                </div>

                <Link
                  href={getPageUrl(Math.min(totalPages, safePage + 1))}
                  onClick={(e) => {
                    e.preventDefault();
                    if (safePage < totalPages) handlePageChange(safePage + 1);
                  }}
                  className={`h-11 px-3.5 rounded-lg border border-[#5E1724]/20 bg-white text-xs font-bold text-[#190D10] hover:border-[#5E1724] inline-flex items-center gap-1.5 transition-colors no-underline ${
                    safePage >= totalPages
                      ? "opacity-40 pointer-events-none"
                      : "cursor-pointer"
                  }`}
                >
                  <span>{copy.next}</span>
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          )}

          {/* Clean Flat Cellar Link Strip */}
          <div className="mt-12 rounded-xl bg-[#4B121D] text-[#FAF6F0] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#C8A253]/25">
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-white">
              {copy.shopBannerTitle}
            </h2>

            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C8A253] hover:bg-[#DFC078] text-[#140609] text-xs font-extrabold uppercase tracking-wider transition-colors shrink-0 no-underline"
            >
              <span>{copy.shopBannerBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
