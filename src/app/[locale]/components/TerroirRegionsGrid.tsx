"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { WEVINO_WINES, type WineEntry, type WineRegion } from "@/lib/data/wines";
import type { WeVinoLang } from "@/store/useWeVinoStore";

const FEATURED_TERROIRS: {
  region: WineRegion;
  tagline: { fr: string; nl: string; en: string; de: string };
  highlights: string;
  accent: string;
}[] = [
  {
    region: "Bordeaux",
    tagline: {
      fr: "Grands Crus Classés & Rive Droite",
      nl: "Grands Crus Classés & Rechteroever",
      en: "Classified Growths & Right Bank",
      de: "Grands Crus Classés & Rechtes Ufer",
    },
    highlights: "Saint-Julien · Margaux · Pomerol · Pessac-Léognan",
    accent: "#5E1724",
  },
  {
    region: "Bourgogne",
    tagline: {
      fr: "Grands Blancs & Climats 1er Cru",
      nl: "Grote Witte & 1er Cru Wijngaarden",
      en: "Premier Cru Whites & Pinot Noir",
      de: "Große Weiße & 1er-Cru-Lagen",
    },
    highlights: "Meursault · Chablis · Nuits-Saint-Georges · Rully",
    accent: "#8E6B24",
  },
  {
    region: "Loire",
    tagline: {
      fr: "Sancerre & Grands Terroirs de Tuffeau",
      nl: "Sancerre & Minerale Terroirwijnen",
      en: "Sancerre & Flinty Loire Estates",
      de: "Sancerre & Mineralische Tuffstein-Terroirs",
    },
    highlights: "François & Pascal Cotat · Pouilly-Fumé · Saumur",
    accent: "#2D5A47",
  },
  {
    region: "Italie",
    tagline: {
      fr: "Piémont, Toscane & Grands Amarone",
      nl: "Piëmonte, Toscane & Grote Amarone",
      en: "Piedmont, Tuscany & Classic Amarone",
      de: "Piemont, Toskana & Große Amarone",
    },
    highlights: "Barolo · Brunello · Chianti Gran Selezione · Veneto",
    accent: "#7B231E",
  },
  {
    region: "Rhône",
    tagline: {
      fr: "Puissance Méditerranéenne & Granit",
      nl: "Zuidelijke Kracht & Graniet",
      en: "Southern Depth & Northern Granite",
      de: "Mediterrane Kraft & Granit-Terroirs",
    },
    highlights: "Châteauneuf-du-Pape · Saint-Joseph · Viognier",
    accent: "#4B1829",
  },
  {
    region: "Espagne",
    tagline: {
      fr: "Vieilles Vignes & Icônes Ibériques",
      nl: "Oude Wijnstokken & Spaanse Iconen",
      en: "Old Vines & Iconic Spanish Cellars",
      de: "Alte Reben & Iberische Ikonen",
    },
    highlights: "Priorat (Clos Erasmus) · Rioja (Tondonia) · Toro",
    accent: "#8A3324",
  },
];

export function TerroirRegionsGrid({ wines }: { wines?: WineEntry[] }) {
  const lang = useLocale() as WeVinoLang;
  const sourceWines = wines && wines.length > 0 ? wines : WEVINO_WINES;

  const title =
    lang === "nl"
      ? {
          eyebrow: "VERKEN PER WIJNREGIO",
          h2: "Van Bordeaux tot Barolo",
          sub: "Klik op een regio om meteen alle beschikbare jaargangen in onze interactieve kelder te filteren.",
        }
      : lang === "en"
      ? {
          eyebrow: "EXPLORE BY TERROIR",
          h2: "From Bordeaux to Barolo",
          sub: "Select any region to filter all available vintages and appellations in our cellar.",
        }
      : lang === "de"
      ? {
          eyebrow: "NACH TERROIR ENTDECKEN",
          h2: "Von Bordeaux bis Barolo",
          sub: "Wählen Sie eine Region, um alle verfügbaren Jahrgänge und Appellationen direkt zu filtern.",
        }
      : {
          eyebrow: "EXPLORER PAR TERROIR",
          h2: "De Bordeaux jusqu'à Barolo",
          sub: "Sélectionnez une appellation pour filtrer instantanément les millésimes disponibles en cave.",
        };

  return (
    <section className="w-full py-14 sm:py-20 bg-[#FAF6F0] border-b border-[#5E1724]/10">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.24em] text-[#5E1724] mb-2">
            <MapPin className="w-3.5 h-3.5 text-[#C8A253]" />
            {title.eyebrow}
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold text-[#190D10]">
            {title.h2}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-[#66585B] mt-2 leading-relaxed">
            {title.sub}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {FEATURED_TERROIRS.map((t) => {
            const winesInRegion = sourceWines.filter((w) => w.region === t.region);
            const minPrice = Math.min(...winesInRegion.map((w) => w.priceInclVat));
            return (
              <Link
                key={t.region}
                href={`/shop?region=${encodeURIComponent(t.region)}` as any}
                className="group rounded-2xl bg-white border border-[#5E1724]/12 hover:border-[#5E1724] p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 w-full h-1 transition-all group-hover:h-1.5"
                  style={{ backgroundColor: t.accent }}
                />
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#C8A253]">
                      {winesInRegion.length}{" "}
                      {lang === "nl"
                        ? "wijnen"
                        : lang === "en"
                        ? "wines"
                        : lang === "de"
                        ? "Weine"
                        : "cuvées"}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#5E1724]">
                      {lang === "nl"
                        ? "Vanaf"
                        : lang === "en"
                        ? "From"
                        : lang === "de"
                        ? "Ab"
                        : "Dès"}{" "}
                      €
                      {minPrice.toFixed(0)}
                    </span>
                  </div>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors">
                    {t.region}
                  </h3>
                  <p className="text-xs font-bold text-[#5E1724]/80 mt-1">
                    {t.tagline[lang]}
                  </p>
                  <p className="text-xs text-[#66585B] mt-3 leading-relaxed">
                    {t.highlights}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#5E1724]/8 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-[#5E1724]">
                  <span>
                    {lang === "nl"
                      ? "Bekijk selectie"
                      : lang === "en"
                      ? "View selection"
                      : lang === "de"
                      ? "Auswahl ansehen"
                      : "Voir la sélection"}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
