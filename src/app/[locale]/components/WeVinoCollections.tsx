"use client";

import { useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { ArrowRight, ChevronLeft, ChevronRight, Wine } from "lucide-react";
import { wineToProduct, type WineEntry } from "@/lib/data/wines";
import { ProductCard } from "@/components/product/ProductCard";
import type { WeVinoLang } from "@/store/useWeVinoStore";

const FLAGSHIP_SLUGS = [
  "domaine-allary-haut-brion-2010-pessac-leognan",
  "chateau-cos-d-estournel-2008-saint-estephe",
  "remi-jobard-meursault-1er-cru-les-genevrieres-2023-meursault",
  "vincent-dauvissat-chablis-1er-cru-vaillons-2020-chablis",
  "domaine-de-trevallon-rouge-2019-provence-alpilles",
  "laurel-de-clos-erasmus-2018-priorat",
  "chateau-latour-a-pomerol-2017-pomerol",
  "lopez-de-heredia-vina-tondonia-rioja-reserva-2011-rioja",
  "chateau-gruaud-larose-2021-saint-julien",
  "chateau-tour-de-mons-2020-margaux",
  "francois-cotat-les-monts-damnes-2022-sancerre",
  "produttori-del-barbaresco-2019-barbaresco",
  "domaine-de-la-janasse-chateauneuf-du-pape-2021-chateauneuf-du-pape",
  "champagne-de-castellane-nv-champagne",
  "petrolo-torrione-2020-toscane",
  "chateau-branaire-ducru-2020-saint-julien",
];

const PER_PAGE = 4;

export function WeVinoCollections({
  wines,
  totalCount,
}: {
  wines?: WineEntry[];
  totalCount?: number;
}) {
  const lang = useLocale() as WeVinoLang;
  const [page, setPage] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  const liveWines = wines && wines.length > 0 ? wines : [];
  const totalWineCount = totalCount && totalCount > 0 ? totalCount : liveWines.length;
  const curated = liveWines.filter((w) => FLAGSHIP_SLUGS.includes(w.slug));
  const showcaseList = (() => {
    const base = curated.length > 0 ? [...curated] : [];
    const seen = new Set(base.map((w) => w.id));
    for (const candidate of liveWines) {
      if (base.length >= 16) break;
      if (!seen.has(candidate.id)) {
        seen.add(candidate.id);
        base.push(candidate);
      }
    }
    return base.slice(0, 16);
  })();

  const totalPages = Math.max(1, Math.ceil(showcaseList.length / PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * PER_PAGE;
  const pageWines = showcaseList.slice(start, start + PER_PAGE);

  const goToPage = (nextPage: number) => {
    const bounded = Math.max(0, Math.min(totalPages - 1, nextPage));
    if (bounded === safePage) return;
    setPage(bounded);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const quickCategories =
    lang === "nl"
      ? [
          { label: "Rood", href: "/shop?color=rouge" },
          { label: "Wit", href: "/shop?color=blanc" },
          { label: "Champagne", href: "/shop?color=bulles" },
          { label: "Zeldzaam", href: "/shop?rare=1" },
        ]
      : lang === "en"
      ? [
          { label: "Red", href: "/shop?color=rouge" },
          { label: "White", href: "/shop?color=blanc" },
          { label: "Champagne", href: "/shop?color=bulles" },
          { label: "Rare", href: "/shop?rare=1" },
        ]
      : lang === "de"
      ? [
          { label: "Rotwein", href: "/shop?color=rouge" },
          { label: "Weißwein", href: "/shop?color=blanc" },
          { label: "Champagner", href: "/shop?color=bulles" },
          { label: "Raritäten", href: "/shop?rare=1" },
        ]
      : [
          { label: "Rouge", href: "/shop?color=rouge" },
          { label: "Blanc", href: "/shop?color=blanc" },
          { label: "Champagne", href: "/shop?color=bulles" },
          { label: "Rares", href: "/shop?rare=1" },
        ];

  const heading =
    lang === "nl"
      ? {
          eyebrow: "SELECTIE UIT DE KELDER",
          title: "Kroonjuwelen uit de Kelder",
          sub: "Beperkte allocaties en grote jaargangen in uitmuntende bewaarconditie.",
          cta: `Bekijk alle ${totalWineCount} wijnen`,
        }
      : lang === "en"
      ? {
          eyebrow: "CURATED FROM THE CELLAR",
          title: "Crown Jewels of the Cellar",
          sub: "Limited single-bottle and small-lot treasures ready for shipping or Liedekerke pickup.",
          cta: `Explore all ${totalWineCount} cuvées`,
        }
      : lang === "de"
      ? {
          eyebrow: "AUSWAHL AUS DEM WEINKELLER",
          title: "Kronjuwelen unseres Kellers",
          sub: "Limitierte Einzelflaschen und große Jahrgänge in perfekter Kellerlagerung in Liedekerke.",
          cta: `Alle ${totalWineCount} Weine entdecken`,
        }
      : {
          eyebrow: "SÉLECTION DE LA CAVE",
          title: "Joyaux de Notre Cave",
          sub: "Flacons de collection et grands millésimes conservés avec soin à Liedekerke.",
          cta: `Explorer les ${totalWineCount} cuvées`,
        };

  return (
    <section
      ref={sectionRef}
      className="w-full py-10 sm:py-16 bg-[#FAF6F0] scroll-mt-24"
    >
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 sm:mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5E1724]/10 border border-[#5E1724]/25 mb-2">
              <Wine className="w-3.5 h-3.5 text-[#5E1724]" />
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#5E1724]">
                {heading.eyebrow}
              </span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] leading-tight">
              {heading.title}
            </h2>
            <p className="text-sm sm:text-base text-[#3D3134] font-medium mt-1.5 max-w-xl leading-relaxed">
              {heading.sub}
            </p>
          </div>

          <Link
            href="/shop"
            className="hidden md:inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm transition-all shrink-0 w-fit"
          >
            <span>{heading.cta}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#DFC078]" />
          </Link>
        </div>

        {/* Fast Mobile Category Shortcuts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 no-scrollbar md:hidden">
          {quickCategories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href as any}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-[#5E1724]/15 text-xs font-bold text-[#190D10] hover:border-[#5E1724] whitespace-nowrap shrink-0"
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {/* Paginated 4-Slot Showcase Grid (always balanced bottle rows) */}
        <div
          key={safePage}
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 items-stretch"
        >
          {pageWines.map((wine) => (
            <ProductCard key={wine.id} product={wineToProduct(wine)} />
          ))}
        </div>

        {/* Clean Unified Pagination Bar + Direct CTA */}
        <div className="mt-6 sm:mt-8 pt-6 border-t border-[#5E1724]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center bg-white border border-[#5E1724]/15 rounded-xl p-1 gap-1 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage === 0}
                aria-label="Previous wines"
                className="h-11 min-w-[44px] px-3 rounded-lg flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="h-5 w-px bg-[#5E1724]/10 shrink-0" aria-hidden="true" />

              <div className="flex items-center justify-center gap-1 min-w-0">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-current={safePage === idx ? "page" : undefined}
                    onClick={() => goToPage(idx)}
                    aria-label={`Page ${idx + 1}`}
                    className={`min-w-[40px] sm:min-w-[42px] h-11 px-2 rounded-lg font-mono text-sm font-bold transition-colors cursor-pointer ${
                      safePage === idx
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
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage >= totalPages - 1}
                aria-label="Next wines"
                className="h-11 min-w-[44px] px-3 rounded-lg flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          )}

          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-7 h-12 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-md transition-all"
          >
            <span>{heading.cta}</span>
            <ArrowRight className="w-4 h-4 text-[#DFC078]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
