"use client";

import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Quote,
  Star,
  Wine,
} from "lucide-react";
import type { PublicReviewItem } from "@/app/actions/admin-reviews";
import type { WeVinoLang } from "@/store/useWeVinoStore";

const PAGE_SIZE = 3;

function resolveProductName(
  name: string | Record<string, string>,
  lang: WeVinoLang
): string {
  if (typeof name === "string") return name;
  if (name && typeof name === "object") {
    return name[lang] || name.fr || name.nl || name.en || name.de || "WeVino";
  }
  return "WeVino";
}

function formatReviewDate(isoDate: string, lang: WeVinoLang): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "";
  const localeMap: Record<WeVinoLang, string> = {
    fr: "fr-BE",
    nl: "nl-BE",
    en: "en-GB",
    de: "de-DE",
  };
  return new Intl.DateTimeFormat(localeMap[lang], {
    month: "short",
    year: "numeric",
  }).format(d);
}

export function HomeReviewsSection({
  reviews,
}: {
  reviews?: PublicReviewItem[];
}) {
  const lang = useLocale() as WeVinoLang;
  const [page, setPage] = useState(1);

  const list = useMemo(() => (Array.isArray(reviews) ? reviews : []), [reviews]);

  if (list.length === 0) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleReviews = list.slice(startIndex, startIndex + PAGE_SIZE);

  const avgRating =
    list.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / list.length;

  const googleReviewsUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL?.trim();

  const copy = {
    fr: {
      eyebrow: "AVIS CLIENTS · CAVE WEVINO",
      title: "La confiance de nos amateurs & tables",
      reviewSingular: "avis vérifié",
      reviewPlural: "avis vérifiés",
      verifiedBadge: "Client vérifié",
      googleCta: "Avis Google",
      prevLabel: "Page précédente",
      nextLabel: "Page suivante",
      pageLabel: "Page",
    },
    nl: {
      eyebrow: "KLANTENREVIEWS · KELDER WEVINO",
      title: "Vertrouwen van wijnliefhebbers & horeca",
      reviewSingular: "geverifieerde review",
      reviewPlural: "geverifieerde reviews",
      verifiedBadge: "Geverifieerde klant",
      googleCta: "Google Reviews",
      prevLabel: "Vorige pagina",
      nextLabel: "Volgende pagina",
      pageLabel: "Pagina",
    },
    en: {
      eyebrow: "CLIENT REVIEWS · WEVINO CELLAR",
      title: "Trusted by collectors & dining rooms",
      reviewSingular: "verified review",
      reviewPlural: "verified reviews",
      verifiedBadge: "Verified client",
      googleCta: "Google Reviews",
      prevLabel: "Previous page",
      nextLabel: "Next page",
      pageLabel: "Page",
    },
    de: {
      eyebrow: "KUNDENSTIMMEN · WEINKELLER WEVINO",
      title: "Vertrauen von Sammlern & Gastronomie",
      reviewSingular: "verifizierte Bewertung",
      reviewPlural: "verifizierte Bewertungen",
      verifiedBadge: "Verifizierter Käufer",
      googleCta: "Google Bewertungen",
      prevLabel: "Vorherige Seite",
      nextLabel: "Nächste Seite",
      pageLabel: "Seite",
    },
  }[lang];

  const gridColsClass =
    visibleReviews.length === 1
      ? "grid-cols-1 max-w-2xl"
      : visibleReviews.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-3";

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <section className="py-12 sm:py-16 bg-[#F7F1E7] border-t border-[#5E1724]/10">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#5E1724] mb-1.5 inline-flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5" />
              <span>{copy.eyebrow}</span>
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#190D10] leading-tight">
              {copy.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white border border-[#5E1724]/15 px-4 py-2 shadow-2xs">
              <div className="flex items-center gap-0.5 text-[#785719]">
                {[1, 2, 3, 4, 5].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className={`w-3.5 h-3.5 ${
                      starIdx <= Math.round(avgRating)
                        ? "fill-[#785719] text-[#785719]"
                        : "text-[#D8CFC2]"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-xs font-extrabold text-[#190D10]">
                {avgRating.toFixed(1)}/5
              </span>
              <span className="text-xs font-semibold text-[#5B4D50]">
                · {list.length}{" "}
                {list.length === 1 ? copy.reviewSingular : copy.reviewPlural}
              </span>
            </div>

            {googleReviewsUrl && (
              <a
                href={googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-extrabold uppercase tracking-wider px-4 py-2 transition-colors"
              >
                <span>{copy.googleCta}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className={`grid gap-4 sm:gap-5 ${gridColsClass}`}>
          {visibleReviews.map((review) => {
            const productTitle = review.product
              ? resolveProductName(review.product.name, lang)
              : null;
            const dateLabel = formatReviewDate(review.created_at, lang);
            const initials = review.customer_name
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() || "")
              .join("");

            return (
              <article
                key={review.id}
                className="rounded-xl bg-white border border-[#5E1724]/12 p-5 sm:p-6 shadow-2xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 text-[#785719]"
                      aria-label={`${review.rating} / 5`}
                    >
                      {[1, 2, 3, 4, 5].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${
                            idx <= review.rating
                              ? "fill-[#785719] text-[#785719]"
                              : "text-[#DFD8CD]"
                          }`}
                        />
                      ))}
                    </div>
                    {dateLabel && (
                      <span className="font-mono text-[11px] font-semibold text-[#6E5F62]">
                        {dateLabel}
                      </span>
                    )}
                  </div>

                  {review.title && (
                    <h3 className="font-editorial text-lg font-bold text-[#190D10] leading-snug">
                      {review.title}
                    </h3>
                  )}

                  <p className="text-sm text-[#3D3134] leading-relaxed">
                    “{review.comment}”
                  </p>
                </div>

                <div className="pt-3 border-t border-[#5E1724]/10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#5E1724]/10 text-[#5E1724] font-bold text-xs inline-flex items-center justify-center shrink-0">
                        {initials || "WV"}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#190D10] truncate">
                          {review.customer_name}
                        </p>
                        {review.is_verified_buyer && (
                          <p className="text-[11px] font-semibold text-[#5E1724] inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>{copy.verifiedBadge}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {review.product && review.product.slug && productTitle && (
                    <Link
                      href={`/product/${review.product.slug}`}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5E1724] hover:text-[#3D0E17] hover:underline truncate max-w-full"
                    >
                      <Wine className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{productTitle}</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-xs font-bold text-[#5B4D50]">
              {copy.pageLabel} {String(safePage).padStart(2, "0")} /{" "}
              {String(totalPages).padStart(2, "0")}
            </p>

            <nav
              aria-label="Reviews pagination"
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#5E1724]/15 p-1 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                aria-label={copy.prevLabel}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {pageNumbers.map((num) => {
                const isActive = num === safePage;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    aria-current={isActive ? "page" : undefined}
                    className={`min-w-8 h-8 px-2.5 rounded-full font-mono text-xs font-extrabold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#5E1724] text-white shadow-xs"
                        : "text-[#3D3134] hover:bg-[#FAF6F0]"
                    }`}
                  >
                    {num}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                aria-label={copy.nextLabel}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          </div>
        )}
      </div>
    </section>
  );
}
