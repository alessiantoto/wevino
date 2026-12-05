"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import { ArrowRight, ChevronLeft, ChevronRight, Wine } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { WEVINO_WINES, wineToProduct } from "@/lib/data/wines";
import { ProductCard } from "@/components/product/ProductCard";
import { useWeVinoStore } from "@/store/useWeVinoStore";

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
];

const PER_PAGE = 4;

export function PrimeraCollections() {
  const lang = useWeVinoStore((s) => s.lang);
  const [page, setPage] = useState(0);

  const curated = WEVINO_WINES.filter((w) => FLAGSHIP_SLUGS.includes(w.slug));
  const showcaseList =
    curated.length >= 15
      ? curated.slice(0, 15)
      : WEVINO_WINES.slice(0, 15);

  const totalPages = Math.ceil((showcaseList.length + 1) / PER_PAGE); // 15 bottles + 1 "See More" Vault Card = 4 pages x 4
  const start = page * PER_PAGE;
  const pageWines = showcaseList.slice(start, start + PER_PAGE);
  const showSeeMoreCard = page === totalPages - 1;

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
          cta: `Bekijk alle ${WEVINO_WINES.length} wijnen`,
          moreBadge: "VOLLEDIGE WIJNLIJST",
          moreTitle: `+${WEVINO_WINES.length - showcaseList.length} andere wijnen in voorraad`,
          moreCta: "Open volledige kelder",
        }
      : lang === "en"
      ? {
          eyebrow: "CURATED FROM THE CELLAR",
          title: "Crown Jewels of the Cellar",
          sub: "Limited single-bottle and small-lot treasures ready for shipping or Liedekerke pickup.",
          cta: `Explore all ${WEVINO_WINES.length} cuvées`,
          moreBadge: "FULL CELLAR ARCHIVE",
          moreTitle: `+${WEVINO_WINES.length - showcaseList.length} more cuvées in stock`,
          moreCta: "View full wine list",
        }
      : lang === "de"
      ? {
          eyebrow: "AUSWAHL AUS DEM WEINKELLER",
          title: "Kronjuwelen unseres Kellers",
          sub: "Limitierte Einzelflaschen und große Jahrgänge in perfekter Kellerlagerung in Liedekerke.",
          cta: `Alle ${WEVINO_WINES.length} Weine entdecken`,
          moreBadge: "GESAMTER WEINKELLER",
          moreTitle: `+${WEVINO_WINES.length - showcaseList.length} weitere Weine auf Lager`,
          moreCta: "Gesamte Weinkarte öffnen",
        }
      : {
          eyebrow: "SÉLECTION DE LA CAVE",
          title: "Joyaux de Notre Cave",
          sub: "Flacons de collection et grands millésimes conservés avec soin à Liedekerke.",
          cta: `Explorer les ${WEVINO_WINES.length} cuvées`,
          moreBadge: "CAVE COMPLÈTE",
          moreTitle: `+${WEVINO_WINES.length - showcaseList.length} autres cuvées en cave`,
          moreCta: "Voir toute la carte",
        };

  return (
    <section className="w-full py-10 sm:py-16 bg-[#FAF6F0]">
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

        {/* Paginated 4-Slot Showcase Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 items-stretch"
          >
            {pageWines.map((wine) => (
              <ProductCard key={wine.id} product={wineToProduct(wine)} />
            ))}

            {showSeeMoreCard && (
              <Link
                href="/shop"
                className="group flex flex-col justify-between rounded-xl bg-gradient-to-br from-[#4B121D] to-[#26090F] border border-[#C8A253]/40 p-4 sm:p-6 text-white shadow-[0_12px_32px_-12px_rgba(75,18,29,0.55)] hover:shadow-[0_18px_40px_-10px_rgba(75,18,29,0.75)] transition-all overflow-hidden relative"
              >
                <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#E5C67D]/15 blur-2xl group-hover:scale-125 transition-transform duration-500" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E8CFA0]">
                    {heading.moreBadge}
                  </span>
                  <span className="w-8 h-8 rounded-lg bg-white/10 border border-[#E8CFA0]/35 flex items-center justify-center">
                    <Wine className="w-4 h-4 text-[#E8CFA0]" />
                  </span>
                </div>

                <div className="relative z-10 my-6">
                  <p className="font-sans tabular-nums text-4xl sm:text-5xl font-extrabold text-[#E5C67D] leading-none mb-2">
                    {WEVINO_WINES.length}
                  </p>
                  <p className="font-editorial text-lg sm:text-2xl font-bold text-white leading-snug">
                    {heading.moreTitle}
                  </p>
                </div>

                <div className="relative z-10 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#E8CFA0] group-hover:text-white transition-colors">
                  <span>{heading.moreCta}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Modern Interactive Pagination + Direct CTA */}
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1.5 bg-white border border-[#5E1724]/15 rounded-xl p-1 shadow-xs">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              aria-label="Previous wines"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setPage(idx)}
                aria-label={`Page ${idx + 1}`}
                className={`min-w-[34px] h-8 px-2.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer ${
                  page === idx
                    ? "bg-[#5E1724] text-[#E8CFA0] shadow-xs"
                    : "text-[#3D3134] hover:bg-[#FAF6F0]"
                }`}
              >
                {idx + 1}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              aria-label="Next wines"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-7 py-3.5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-xs uppercase tracking-[0.14em] shadow-md transition-all"
          >
            <span>{heading.cta}</span>
            <ArrowRight className="w-4 h-4 text-[#DFC078]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
