"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { ArrowRight } from "lucide-react";
import {
  WINE_REGIONS,
  type WineEntry,
  type WineRegion,
} from "@/lib/data/wines";
import { REGION_SLUG_MAP } from "@/lib/data/regions";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { formatRawPrice } from "@/utils/currency";

const TERROIR_CARDS: {
  region: WineRegion;
  image: string;
  subtitle: { fr: string; nl: string; en: string; de: string };
  highlights: string;
  accent: string;
}[] = [
    {
      region: "Bordeaux",
      image: "/images/regions/bordeaux.jpg",
      subtitle: {
        fr: "Grands Crus Classés & Millésimes de Garde",
        nl: "Grands Crus Classés & Bewaarwijnen",
        en: "Classified Growths & Cellar Vintages",
        de: "Grands Crus Classés & Lagerfähige Jahrgänge",
      },
      highlights: "Saint-Julien · Margaux · Pomerol · Pessac-Léognan",
      accent: "from-[#4B121D]/90 via-[#4B121D]/35 to-black/20",
    },
    {
      region: "Bourgogne",
      image: "/images/regions/bourgogne.jpg",
      subtitle: {
        fr: "1ers Crus Ciselés & Climats Confidentiels",
        nl: "Fijne 1ers Crus & Zeldzame Climats",
        en: "Premier Cru Chardonnays & Pinot Noirs",
        de: "Präzise 1ers Crus & Seltene Climats",
      },
      highlights: "Meursault · Chablis · Nuits-Saint-Georges · Rully",
      accent: "from-[#3D2B0D]/92 via-[#3D2B0D]/35 to-black/20",
    },
    {
      region: "Loire",
      image: "/images/regions/loire.jpg",
      subtitle: {
        fr: "Sancerre & Pouilly-Fumé de Haute Couture",
        nl: "Sancerre & Pouilly-Fumé op Krijtbodem",
        en: "Mineral Sauvignon & Loire Legends",
        de: "Sancerre & Pouilly-Fumé vom Kalk & Feuerstein",
      },
      highlights: "François Cotat · Pascal Cotat · Claude Riffault",
      accent: "from-[#1F2D1B]/92 via-[#1F2D1B]/35 to-black/20",
    },
    {
      region: "Italie",
      image: "/images/regions/italie.jpg",
      subtitle: {
        fr: "Toscane, Barolo, Brunello & Amarone",
        nl: "Toscane, Barolo, Brunello & Amarone",
        en: "Iconic Barolo, Brunello & Super Tuscans",
        de: "Toskana, Barolo, Brunello & Amarone",
      },
      highlights: "Brunello · Chianti Gran Selezione · Barolo · Petrolo",
      accent: "from-[#4A1710]/92 via-[#4A1710]/35 to-black/20",
    },
    {
      region: "Rhône",
      image: "/images/regions/rhone.jpg",
      subtitle: {
        fr: "Châteauneuf-du-Pape & Vallée Septentrionale",
        nl: "Châteauneuf-du-Pape & Noordelijke Rhône",
        en: "Châteauneuf-du-Pape & Granite Syrahs",
        de: "Châteauneuf-du-Pape & Nördliche Rhône",
      },
      highlights: "Domaine de la Janasse · Saint-Joseph · Saint-Péray",
      accent: "from-[#38121E]/92 via-[#38121E]/35 to-black/20",
    },
    {
      region: "Espagne",
      image: "/images/regions/espagne.jpg",
      subtitle: {
        fr: "Priorat, Rioja Reserva & Terroirs Ibériques",
        nl: "Priorat, Rioja Reserva & Spaanse Parels",
        en: "Priorat Icons & Classic Rioja Reserva",
        de: "Priorat, Rioja Reserva & Iberische Terroirs",
      },
      highlights: "Laurel de Clos Erasmus · Viña Tondonia 2011",
      accent: "from-[#441B0F]/92 via-[#441B0F]/35 to-black/20",
    },
  ];

const SECONDARY_TERROIR_META: Record<
  string,
  {
    label: { fr: string; nl: string; en: string; de: string };
    subtitle: { fr: string; nl: string; en: string; de: string };
    highlights: string;
  }
> = {
  Champagne: {
    label: { fr: "Champagne", nl: "Champagne", en: "Champagne", de: "Champagne" },
    subtitle: {
      fr: "Bulles fines & cuvée de tradition",
      nl: "Fijne bubbels & klassieke assemblage",
      en: "Fine bubbles & classic cuvée",
      de: "Feine Perlage & klassische Cuvée",
    },
    highlights: "De Castellane · Brut NV",
  },
  "Sud de la France": {
    label: {
      fr: "Sud de la France",
      nl: "Zuid-Frankrijk",
      en: "Southern France",
      de: "Südfrankreich",
    },
    subtitle: {
      fr: "Provence, Languedoc & Corbières",
      nl: "Provence, Languedoc & Corbières",
      en: "Provence, Languedoc & Corbières",
      de: "Provence, Languedoc & Corbières",
    },
    highlights: "Domaine de Trévallon · Vaïsse · Castelmaure",
  },
  Allemagne: {
    label: { fr: "Allemagne", nl: "Duitsland", en: "Germany", de: "Deutschland" },
    subtitle: {
      fr: "Pfalz & Spätburgunder de garde",
      nl: "Pfalz & Spätburgunder bewaarwijnen",
      en: "Pfalz Pinot Noir & Reserve",
      de: "Pfalz & lagerfähiger Spätburgunder",
    },
    highlights: "Weingut Neiss · Magnum 1.5L & Réserve",
  },
  "Vins du Monde": {
    label: {
      fr: "Vins du Monde",
      nl: "Wereldwijnen",
      en: "World Wines",
      de: "Weine der Welt",
    },
    subtitle: {
      fr: "Napa, Nouvelle-Zélande, Australie & Chili",
      nl: "Napa, Nieuw-Zeeland, Australië & Chili",
      en: "Napa Valley, New Zealand, Australia & Chile",
      de: "Napa Valley, Neuseeland, Australien & Chile",
    },
    highlights: "Cloudy Bay · Christian Moueix · Mitolo",
  },
};

export interface RegionTerroirStat {
  count: number;
  minIncl: number;
  minExcl: number;
}

export function WineTerroirGrid({
  wines: propWines,
  regionStats,
}: {
  wines?: WineEntry[];
  regionStats?: Record<string, RegionTerroirStat>;
}) {
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const vatMode = useWeVinoStore((s) => s.vatMode);
  const liveWines = propWines && propWines.length > 0 ? propWines : [];

  const regionDisplay = (r: string) => {
    const map: Record<string, { fr: string; nl: string; en: string; de: string }> = {
      Bordeaux: { fr: "Bordeaux", nl: "Bordeaux", en: "Bordeaux", de: "Bordeaux" },
      Bourgogne: { fr: "Bourgogne", nl: "Bourgogne", en: "Burgundy", de: "Burgund" },
      Loire: { fr: "Loire", nl: "Loire", en: "Loire", de: "Loire" },
      Italie: { fr: "Italie", nl: "Italië", en: "Italy", de: "Italien" },
      Rhône: { fr: "Rhône", nl: "Rhône", en: "Rhône", de: "Rhône" },
      Espagne: { fr: "Espagne", nl: "Spanje", en: "Spain", de: "Spanien" },
    };
    return map[r]?.[lang] || SECONDARY_TERROIR_META[r]?.label[lang] || r;
  };
  const cuveeUnit = (count: number) =>
    lang === "de" ? (count === 1 ? "Cuvée" : "Cuvées") : count === 1 ? "cuvée" : "cuvées";

  const getRegionStats = (region: WineRegion) => {
    const pre = regionStats?.[region];
    if (pre) {
      return {
        count: pre.count,
        minPrice: vatMode === "excl" ? pre.minExcl : pre.minIncl,
      };
    }
    const wines = liveWines.filter((w) => w.region === region);
    const getPrice = (w: WineEntry) =>
      vatMode === "excl" ? w.priceExclVat : w.priceInclVat;
    const minPrice = wines.length > 0 ? Math.min(...wines.map(getPrice)) : 0;
    return { count: wines.length, minPrice };
  };

  const featuredSet = new Set(TERROIR_CARDS.map((c) => c.region));
  const secondaryRegions = WINE_REGIONS.filter((r) => !featuredSet.has(r));

  const fromLabel =
    lang === "de" ? "ab" : lang === "nl" ? "vanaf" : lang === "en" ? "from" : "dès";
  const exploreLabel =
    lang === "de"
      ? "Entdecken"
      : lang === "nl"
        ? "Ontdek"
        : lang === "en"
          ? "Explore"
          : "Explorer";
  const vatSuffix =
    vatMode === "excl"
      ? lang === "de"
        ? "exkl."
        : lang === "nl"
          ? "excl."
          : lang === "en"
            ? "excl."
            : "HTVA"
      : "";

  const heading =
    lang === "de"
      ? {
        eyebrow: "TERROIRS & APPELLATIONEN",
        title: "Unsere 10 Weinregionen entdecken",
        cta: "Cuvées ansehen",
        moreLabel: "Weitere Terroirs & Weine der Welt",
      }
      : lang === "nl"
        ? {
          eyebrow: "TERROIRS & REGIO'S",
          title: "Verken onze 10 Wijnregio's",
          cta: "Bekijk wijnen",
          moreLabel: "Overige Terroirs & Wereldwijnen",
        }
        : lang === "en"
          ? {
            eyebrow: "TERROIRS & APPELLATIONS",
            title: "Explore All 10 Wine Regions",
            cta: "View cuvées",
            moreLabel: "Additional Regions & Cellar Selections",
          }
          : {
            eyebrow: "TERROIRS & APPELLATIONS",
            title: "Explorer nos 10 Régions Viticoles",
            cta: "Voir les cuvées",
            moreLabel: "Autres Terroirs & Vins du Monde",
          };

  return (
    <section className="w-full py-14 sm:py-20 bg-[#F4EDE2] border-y border-[#5E1724]/10">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-8 gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#5E1724] mb-1.5">
              {heading.eyebrow}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] leading-tight">
              {heading.title}
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden md:inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17]"
          >
            <span>{heading.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Primary 6 Editorial Terroir Photo Cards */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-5 no-scrollbar">
          {TERROIR_CARDS.map((card) => {
            const { count, minPrice } = getRegionStats(card.region);

            return (
              <Link
                key={card.region}
                href={`/vins/${REGION_SLUG_MAP[card.region]}`}
                className="group relative rounded-xl p-5 sm:p-6 text-white bg-[#2A0E15] shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between min-h-[215px] sm:min-h-[250px] w-[76vw] sm:w-[46vw] md:w-auto shrink-0 snap-start"
              >
                <Image
                  src={card.image}
                  alt={regionDisplay(card.region)}
                  fill
                  sizes="(max-width: 640px) 80vw, (max-width: 1024px) 48vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${card.accent}`} />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 border border-white/20 text-xs font-bold text-[#F2DA9C] whitespace-nowrap">
                    {count} {cuveeUnit(count)} · {fromLabel}{" "}
                    <span className="font-mono text-white">
                      {formatRawPrice(minPrice)}
                      {vatSuffix ? ` ${vatSuffix}` : ""}
                    </span>
                  </span>
                </div>

                <div className="relative z-10 mt-auto">
                  <h3 className="font-editorial text-3xl sm:text-4xl font-bold text-white mb-1 group-hover:text-[#F2DA9C] transition-colors drop-shadow-sm">
                    {regionDisplay(card.region)}
                  </h3>
                  <div className="flex items-end justify-between gap-3">
                    <p className="text-sm text-[#FAF6F0]/95 font-medium line-clamp-1 drop-shadow-xs">
                      {card.subtitle[lang]}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-white/90 group-hover:text-[#F2DA9C] shrink-0 transition-transform group-hover:translate-x-0.5">
                      <span>{exploreLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Compact 4 Complementary Regions Strip */}
        {secondaryRegions.length > 0 && (
          <div className="mt-6">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#5E1724] mb-3">
              {heading.moreLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
              {secondaryRegions.map((region) => {
                const { count, minPrice } = getRegionStats(region);
                const meta = SECONDARY_TERROIR_META[region];
                const title = meta ? meta.label[lang] : region;

                return (
                  <Link
                    key={region}
                    href={`/vins/${REGION_SLUG_MAP[region]}`}
                    className="group rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#5E1724]/15 hover:border-[#5E1724] px-4 py-3.5 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h3 className="font-editorial text-lg font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors truncate">
                        {title}
                      </h3>
                      <p className="text-xs font-medium text-[#5B4D50] mt-0.5">
                        {count} {cuveeUnit(count)} · {fromLabel}{" "}
                        <span className="font-mono font-bold text-[#190D10]">
                          {formatRawPrice(minPrice)}
                          {vatSuffix ? ` ${vatSuffix}` : ""}
                        </span>
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#5E1724] shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-5 md:hidden">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-white border border-[#5E1724]/20 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:border-[#5E1724] transition-colors"
          >
            <span>{heading.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
