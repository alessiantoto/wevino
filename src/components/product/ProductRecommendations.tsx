"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { ProductCard } from "@/components/product/ProductCard";
import { WEVINO_BLOG_CATEGORIES, type WeVinoBlogPost } from "@/lib/data/wevino-blog";
import type { SmartWineRecommendation } from "@/lib/data/recommendations";

interface ProductRecommendationsProps {
  recommendations: SmartWineRecommendation[];
  articles: WeVinoBlogPost[];
  region: string;
}

const PAGE_SIZE = 4;

export function ProductRecommendations({
  recommendations,
  articles,
  region,
}: ProductRecommendationsProps) {
  const lang = useWeVinoStore((s) => s.lang) as "fr" | "nl" | "en" | "de";
  const [page, setPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(recommendations.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleRecs = recommendations.slice(
    safePage * PAGE_SIZE,
    (safePage + 1) * PAGE_SIZE
  );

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

  const journalEyebrow = "Le Journal WeVino";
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

  return (
    <div className="container mx-auto px-4 md:px-8 max-w-7xl pb-20 pt-2 space-y-12">
      {recommendations.length > 0 && (
        <section className="pt-8 border-t border-[#5E1724]/10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#785719] mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{recEyebrow}</span>
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
                {recHeading}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {totalPages > 1 && (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPage((p) => (p - 1 + totalPages) % totalPages)}
                    aria-label="Previous"
                    className="w-11 h-11 rounded-lg border border-[#5E1724]/15 bg-white hover:border-[#5E1724] text-[#190D10] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5 px-1">
                    {Array.from({ length: totalPages }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPage(idx)}
                        aria-label={`Page ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === safePage
                            ? "w-6 bg-[#5E1724]"
                            : "w-2 bg-[#5E1724]/25 hover:bg-[#5E1724]/50"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPage((p) => (p + 1) % totalPages)}
                    aria-label="Next"
                    className="w-11 h-11 rounded-lg border border-[#5E1724]/15 bg-white hover:border-[#5E1724] text-[#190D10] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <Link
                href={`/shop?region=${encodeURIComponent(region)}`}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline"
              >
                <span>{viewAll}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
            {visibleRecs.map((rec) => (
              <div key={rec.product.id} className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold text-[#785719] px-0.5 truncate">
                  {rec.reason[lang] || rec.reason.fr}
                </p>
                <div className="flex-1 flex">
                  <ProductCard product={rec.product} />
                </div>
              </div>
            ))}
          </div>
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
