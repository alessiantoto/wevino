"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Wine,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { ProductCard } from "@/components/product/ProductCard";
import { WEVINO_BLOG_CATEGORIES } from "@/lib/data/wevino-blog-meta";
import type { WeVinoBlogPost } from "@/lib/data/wevino-blog-types";
import type { SmartWineRecommendation } from "@/lib/data/recommendations";

interface ProductRecommendationsProps {
  recommendations: SmartWineRecommendation[];
  articles: Array<Omit<WeVinoBlogPost, "content"> & { content?: WeVinoBlogPost["content"] }>;
  region: string;
}

const PAGE_SIZE = 4;

export function ProductRecommendations({
  recommendations,
  articles,
  region,
}: ProductRecommendationsProps) {
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const [page, setPage] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  const totalPages = Math.max(1, Math.ceil(recommendations.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleRecs = recommendations.slice(
    safePage * PAGE_SIZE,
    (safePage + 1) * PAGE_SIZE
  );

  const goToRecPage = (nextIndex: number) => {
    const bounded = Math.max(0, Math.min(totalPages - 1, nextIndex));
    if (bounded === safePage) return;
    setPage(bounded);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const prevLabel =
    lang === "nl"
      ? "Vorige"
      : lang === "en"
        ? "Previous"
        : lang === "de"
          ? "Zurück"
          : "Précédent";
  const nextLabel =
    lang === "nl"
      ? "Volgende"
      : lang === "en"
        ? "Next"
        : lang === "de"
          ? "Weiter"
          : "Suivant";

  const recEyebrow =
    lang === "nl"
      ? "Sommelier selectie"
      : lang === "en"
        ? "Sommelier pairing"
        : lang === "de"
          ? "Sommelier-Empfehlung"
          : "Sélection du Sommelier";

  const recHeading =
    lang === "nl"
      ? "Als deze cuvée u aanspreekt"
      : lang === "en"
        ? "If you enjoy this bottle"
        : lang === "de"
          ? "Wenn Ihnen dieser Wein gefällt"
          : "Si vous aimez cette cuvée";

  const viewAll =
    lang === "nl"
      ? "Bekijk de kelder"
      : lang === "en"
        ? "Explore cellar"
        : lang === "de"
          ? "Keller entdecken"
          : "Voir la cave";

  const journalEyebrow =
    lang === "nl"
      ? "Het WeVino Journaal"
      : lang === "en"
        ? "The WeVino Journal"
        : lang === "de"
          ? "Das WeVino Journal"
          : "Le Journal WeVino";
  const journalHeading =
    lang === "nl"
      ? "Om verder te proeven & te verdiepen"
      : lang === "en"
        ? "Cellar notes & reading"
        : lang === "de"
          ? "Passende Artikel im Journal"
          : "Pour prolonger la dégustation";

  const readArticleLabel =
    lang === "nl"
      ? "Lees het artikel"
      : lang === "en"
        ? "Read article"
        : lang === "de"
          ? "Artikel lesen"
          : "Lire l'article";

  const fullJournalLabel =
    lang === "nl"
      ? "Lees het volledige journaal"
      : lang === "en"
        ? "Read the full journal"
        : lang === "de"
          ? "Das gesamte Journal lesen"
          : "Lire tout le journal";

  const startIdx = safePage * PAGE_SIZE + 1;
  const endIdx = Math.min(recommendations.length, (safePage + 1) * PAGE_SIZE);
  const rangeSummaryLabel =
    lang === "nl"
      ? `${startIdx}–${endIdx} van ${recommendations.length} suggesties`
      : lang === "en"
        ? `${startIdx}–${endIdx} of ${recommendations.length} selections`
        : lang === "de"
          ? `${startIdx}–${endIdx} von ${recommendations.length} Empfehlungen`
          : `${startIdx}–${endIdx} sur ${recommendations.length} cuvées`;

  return (
    <div className="container mx-auto px-4 md:px-8 max-w-7xl pb-20 lg:pb-12 pt-2 space-y-10">
      {recommendations.length > 0 && (
        <section
          ref={sectionRef}
          className="pt-8 border-t border-[#5E1724]/10 scroll-mt-28"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#785719] mb-1 flex items-center gap-1.5">
                <Wine className="w-3.5 h-3.5 shrink-0" />
                <span>{recEyebrow}</span>
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
                {recHeading}
              </h2>
            </div>

            <Link
              href={`/shop?region=${encodeURIComponent(region)}`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline"
            >
              <span>{viewAll}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
            {visibleRecs.map((rec) => (
              <div key={rec.product.id} className="flex">
                <ProductCard product={rec.product} />
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="pt-6 mt-6 border-t border-[#5E1724]/10 flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <p className="text-xs font-semibold text-[#5B4D50]">
                {rangeSummaryLabel}
              </p>

              <div className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center bg-white border border-[#5E1724]/15 rounded-xl p-1 gap-1 shadow-2xs">
                <button
                  type="button"
                  disabled={safePage <= 0}
                  onClick={() => goToRecPage(safePage - 1)}
                  aria-label={prevLabel}
                  className={`h-11 min-w-[44px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
                    safePage <= 0
                      ? "text-[#66585B]/35 cursor-not-allowed"
                      : "text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724] cursor-pointer"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{prevLabel}</span>
                </button>

                <div className="h-5 w-px bg-[#5E1724]/10 shrink-0" aria-hidden="true" />

                <div className="flex items-center justify-center gap-1 min-w-0">
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-current={idx === safePage ? "page" : undefined}
                      aria-label={`Page ${idx + 1}`}
                      onClick={() => goToRecPage(idx)}
                      className={`min-w-[40px] sm:min-w-[42px] h-11 px-2 rounded-lg font-mono text-sm font-bold transition-colors cursor-pointer ${
                        idx === safePage
                          ? "bg-[#5E1724] text-white"
                          : "text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <div className="h-5 w-px bg-[#5E1724]/10 shrink-0" aria-hidden="true" />

                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => goToRecPage(safePage + 1)}
                  aria-label={nextLabel}
                  className={`h-11 min-w-[44px] px-3 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
                    safePage >= totalPages - 1
                      ? "text-[#66585B]/35 cursor-not-allowed"
                      : "text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724] cursor-pointer"
                  }`}
                >
                  <span className="hidden sm:inline">{nextLabel}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </nav>
          )}
        </section>
      )}

      {articles.length > 0 && (
        <section className="pt-8 border-t border-[#5E1724]/10">
          <div className="mb-5">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#785719] mb-1 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{journalEyebrow}</span>
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
              {journalHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {articles.map((post) => {
              const catLabel =
                WEVINO_BLOG_CATEGORIES[post.category]?.label[lang] ||
                WEVINO_BLOG_CATEGORIES[post.category]?.label.fr;
              return (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group rounded-xl bg-white border border-[#5E1724]/10 hover:border-[#5E1724]/30 p-5 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#785719]">
                      {catLabel}
                    </span>
                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors leading-snug">
                      {post.title[lang] || post.title.fr}
                    </h3>
                    <p className="text-sm text-[#3D3134] leading-relaxed line-clamp-2">
                      {post.excerpt[lang] || post.excerpt.fr}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724]">
                    <span>{readArticleLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-5">
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline"
            >
              <span>{fullJournalLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
