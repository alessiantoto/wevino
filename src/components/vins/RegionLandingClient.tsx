"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  ArrowUpDown,
  ChevronRight,
  Grape,
  MapPin,
  PackageCheck,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { ProductCard } from "@/components/product/ProductCard";
import { wineToProduct, type WineEntry } from "@/lib/data/wines";
import type { RegionMeta, RegionStats } from "@/lib/data/regions";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { formatRawPrice } from "@/utils/currency";
import { cn } from "@/lib/utils";
import { WeVinoSelect } from "@/components/ui/WeVinoSelect";

export interface OtherRegionCardData {
  meta: RegionMeta;
  totalCuvees: number;
  totalBottles: number;
  minPriceIncl: number;
  minPriceExcl: number;
}

type SupportedLang = WeVinoLang | "de";

interface RegionLandingClientProps {
  initialLocale: SupportedLang;
  regionMeta: RegionMeta;
  stats: RegionStats;
  otherRegions: OtherRegionCardData[];
}

type RegionSortKey = "featured" | "price-asc" | "price-desc" | "vintage-desc";

function sortRegionWines(
  wines: WineEntry[],
  sortBy: RegionSortKey,
  vatMode: "incl" | "excl"
): WineEntry[] {
  const getPrice = (w: WineEntry) =>
    vatMode === "excl" ? w.priceExclVat : w.priceInclVat;

  return [...wines].sort((a, b) => {
    if (sortBy === "price-asc") {
      return getPrice(a) - getPrice(b);
    }
    if (sortBy === "price-desc") {
      return getPrice(b) - getPrice(a);
    }
    if (sortBy === "vintage-desc") {
      const va = a.vintage === "NV" ? 0 : a.vintage;
      const vb = b.vintage === "NV" ? 0 : b.vintage;
      if (vb !== va) return vb - va;
      return getPrice(b) - getPrice(a);
    }

    // Default "featured": rare allocations & featured sommelier picks first, then price desc
    const scoreA = (a.isRare ? 2 : 0) + (a.featured ? 1 : 0);
    const scoreB = (b.isRare ? 2 : 0) + (b.featured ? 1 : 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return getPrice(b) - getPrice(a);
  });
}

const emptySubscribe = () => () => {};

export function RegionLandingClient({
  initialLocale,
  regionMeta,
  stats,
  otherRegions,
}: RegionLandingClientProps) {
  const storeLang = useWeVinoStore((s) => s.lang);
  const setLang = useWeVinoStore((s) => s.setLang);
  const vatMode = useWeVinoStore((s) => s.vatMode);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [sortBy, setSortBy] = useState<RegionSortKey>("featured");

  useEffect(() => {
    if (
      initialLocale === "nl" ||
      initialLocale === "en" ||
      initialLocale === "de"
    ) {
      setLang(initialLocale as WeVinoLang);
    }
  }, [initialLocale, setLang]);

  const lang: SupportedLang = mounted ? (storeLang as SupportedLang) : initialLocale;
  const regionName = regionMeta.name[lang];

  const appellationCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const w of stats.wines) {
      counts.set(w.appellation, (counts.get(w.appellation) ?? 0) + 1);
    }
    return counts;
  }, [stats.wines]);

  const sortedWines = useMemo(
    () => sortRegionWines(stats.wines, sortBy, vatMode),
    [stats.wines, sortBy, vatMode]
  );

  const startingPrice =
    vatMode === "excl" ? stats.minPriceExcl : stats.minPriceIncl;
  const maxPrice = vatMode === "excl" ? stats.maxPriceExcl : stats.maxPriceIncl;

  const numericVintages = stats.vintages.filter(
    (v): v is number => typeof v === "number"
  );
  const vintageSummary =
    numericVintages.length > 0
      ? numericVintages[0] === numericVintages[numericVintages.length - 1]
        ? String(numericVintages[0])
        : `${numericVintages[numericVintages.length - 1]} – ${numericVintages[0]}`
      : stats.vintages.includes("NV")
      ? "NV"
      : "";

  const vatLabel =
    vatMode === "excl"
      ? lang === "de"
        ? "exkl. MwSt."
        : lang === "nl"
        ? "excl. btw"
        : lang === "en"
        ? "excl. VAT"
        : "HTVA"
      : lang === "de"
      ? "inkl. MwSt."
      : lang === "nl"
      ? "incl. btw"
      : lang === "en"
      ? "incl. VAT"
      : "TVAC";

  const copy =
    lang === "de"
      ? {
          cave: "Weinkeller",
          cuveesUnit: stats.totalCuvees === 1 ? "Cuvée" : "Cuvées",
          bottlesUnit:
            stats.totalBottles === 1
              ? "Flasche auf Lager (Liedekerke)"
              : "Flaschen auf Lager (Liedekerke)",
          fromLabel: "Ab",
          deliveryNote: "DPD Europa · 22 EU-Länder · Berechnung im Warenkorb",
          appellationsLabel: "Appellationen dieser Region",
          grapesLabel: "Rebsorten",
          vintagesLabel: "Jahrgänge",
          viewInShop: "Im gefilterten Katalog öffnen",
          gridHeading: `Unsere ${stats.totalCuvees} ${regionName}-Cuvées`,
          sortLabel: "Sortierung",
          sortOptions: {
            featured: "Raritäten & Sommelier-Auswahl",
            "price-asc": "Preis aufsteigend",
            "price-desc": "Preis absteigend",
            "vintage-desc": "Neuester Jahrgang zuerst",
          },
          otherEyebrow: "WEITER ENTDECKEN",
          otherTitle: "Unsere 9 weiteren Weinregionen entdecken",
          otherCta: "Gesamte Weinkarte",
          btlsShort: "Fl.",
        }
      : lang === "nl"
      ? {
          cave: "Kelder",
          cuveesUnit: stats.totalCuvees === 1 ? "cuvée" : "cuvées",
          bottlesUnit:
            stats.totalBottles === 1
              ? "fles in stock (Liedekerke)"
              : "flessen op voorraad (Liedekerke)",
          fromLabel: "Vanaf",
          deliveryNote: "DPD Europa · 22 EU-landen · Tarief in winkelmand",
          appellationsLabel: "Appellaties in deze regio",
          grapesLabel: "Druivenrassen",
          vintagesLabel: "Jaargangen",
          viewInShop: "Open in filtercatalogus",
          gridHeading: `Onze ${stats.totalCuvees} ${regionName}-cuvées`,
          sortLabel: "Sortering",
          sortOptions: {
            featured: "Zeldzaam & Sommelier Selectie",
            "price-asc": "Prijs oplopend",
            "price-desc": "Prijs aflopend",
            "vintage-desc": "Nieuwste jaargang eerst",
          },
          otherEyebrow: "VERDER ONTDEKKEN",
          otherTitle: "Ontdek onze 9 andere wijnregio's",
          otherCta: "Volledige wijnkaart",
          btlsShort: "fl.",
        }
      : lang === "en"
      ? {
          cave: "Cellar",
          cuveesUnit: stats.totalCuvees === 1 ? "cuvée" : "cuvées",
          bottlesUnit:
            stats.totalBottles === 1
              ? "bottle in stock (Liedekerke)"
              : "bottles in stock (Liedekerke)",
          fromLabel: "From",
          deliveryNote: "DPD Europe · 22 EU countries · Calculated at checkout",
          appellationsLabel: "Appellations in this region",
          grapesLabel: "Grape varieties",
          vintagesLabel: "Vintages",
          viewInShop: "Open in filtered catalog",
          gridHeading: `All ${stats.totalCuvees} ${regionName} Cuvées`,
          sortLabel: "Sort",
          sortOptions: {
            featured: "Rare & Sommelier Picks",
            "price-asc": "Price: low to high",
            "price-desc": "Price: high to low",
            "vintage-desc": "Newest vintage first",
          },
          otherEyebrow: "EXPLORE FURTHER",
          otherTitle: "Explore our 9 other wine regions",
          otherCta: "Full wine list",
          btlsShort: "btls",
        }
      : {
          cave: "Cave",
          cuveesUnit: stats.totalCuvees === 1 ? "cuvée" : "cuvées",
          bottlesUnit:
            stats.totalBottles === 1
              ? "bouteille en stock (Liedekerke)"
              : "bouteilles en stock (Liedekerke)",
          fromLabel: "Dès",
          deliveryNote: "DPD Europe · 22 pays UE · Calculé au panier",
          appellationsLabel: "Appellations de la région",
          grapesLabel: "Cépages",
          vintagesLabel: "Millésimes",
          viewInShop: "Voir dans la carte filtrée",
          gridHeading: `Nos ${stats.totalCuvees} cuvées de ${regionName}`,
          sortLabel: "Tri",
          sortOptions: {
            featured: "Allocations Rares & Sélection",
            "price-asc": "Prix croissant",
            "price-desc": "Prix décroissant",
            "vintage-desc": "Millésimes récents",
          },
          otherEyebrow: "POURSUIVRE LA DÉGUSTATION",
          otherTitle: "Explorer nos 9 autres régions viticoles",
          otherCta: "Toute la carte",
          btlsShort: "btl",
        };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6F0] relative z-10 pb-20">
      {/* Editorial Limestone & Burgundy Header */}
      <section className="pt-3 sm:pt-6 md:pt-8 pb-7 sm:pb-10 bg-gradient-to-b from-[#FAF6F0] via-[#FAF6F0] to-[#F3ECE0] border-b border-[#5E1724]/12">
        <div className="container mx-auto px-4 md:px-8 max-w-7xl">
          {/* Breadcrumb: WeVino > Cave > Region */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-widest text-[#66585B] mb-4 sm:mb-5 min-w-0"
          >
            <Link
              href="/"
              className="hover:text-[#5E1724] transition-colors shrink-0"
            >
              WeVino
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <Link
              href="/shop"
              className="hover:text-[#5E1724] transition-colors shrink-0"
            >
              {copy.cave}
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <span className="text-[#5E1724] truncate">{regionName}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Title + Factual Intro */}
            <div className="lg:col-span-8 space-y-4">
              <div>
                <p className="text-[10.5px] font-black uppercase tracking-[0.22em] text-[#785719] mb-1.5">
                  {regionMeta.tagline[lang]}
                </p>
                <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-bold text-[#190D10] tracking-tight leading-[1.03]">
                  {regionName}
                </h1>
              </div>

              <p className="text-sm sm:text-base text-[#3D3134] font-medium leading-relaxed max-w-3xl">
                {regionMeta.intro[lang]}
              </p>

              {/* Dynamic Stats Pills */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#5E1724] text-[#FAF6F0] text-xs font-bold shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#DFC078]" />
                  <span>
                    {stats.totalCuvees} {copy.cuveesUnit}
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#5E1724]/15 text-[#190D10] text-xs font-bold">
                  <PackageCheck className="w-3.5 h-3.5 text-[#176B4A]" />
                  <span>
                    {stats.totalBottles} {copy.bottlesUnit}
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF0D7] border border-[#C8A253]/55 text-[#5E1724] text-xs font-mono font-extrabold">
                  <Tag className="w-3.5 h-3.5 text-[#785719]" />
                  <span>
                    {copy.fromLabel} {formatRawPrice(startingPrice)} {vatLabel}
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 border border-[#5E1724]/12 text-[#4A3D40] text-xs font-semibold">
                  <Truck className="w-3.5 h-3.5 text-[#5E1724]" />
                  <span>{copy.deliveryNote}</span>
                </span>
              </div>
            </div>

            {/* Terroir Summary Card (Grapes, Vintages, Price Range) */}
            <div className="lg:col-span-4 rounded-2xl bg-white/95 border border-[#5E1724]/15 p-4 sm:p-5 shadow-[0_10px_30px_-14px_rgba(20,6,9,0.1)] space-y-3">
              {stats.grapes.length > 0 && (
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[#785719]">
                    <Grape className="w-3.5 h-3.5" />
                    <span>{copy.grapesLabel}</span>
                  </p>
                  <p className="text-xs sm:text-[13px] font-medium text-[#190D10] leading-snug">
                    {stats.grapes.join(" · ")}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#5E1724]/10">
                {vintageSummary && (
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#66585B]">
                      {copy.vintagesLabel}
                    </p>
                    <p className="font-mono text-sm font-bold text-[#190D10] mt-0.5">
                      {vintageSummary}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#66585B]">
                    {vatLabel}
                  </p>
                  <p className="font-mono text-sm font-bold text-[#5E1724] mt-0.5">
                    {startingPrice === maxPrice
                      ? formatRawPrice(startingPrice)
                      : `${formatRawPrice(startingPrice)} – ${formatRawPrice(maxPrice)}`}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#5E1724]/10">
                <Link
                  href={`/shop?region=${encodeURIComponent(regionMeta.region)}`}
                  className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#5E1724] text-[#5E1724] hover:text-white border border-[#5E1724]/15 text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  <span>{copy.viewInShop}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Clickable Appellation Filter Pills -> /shop?region=...&appellation=... */}
          {stats.appellations.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#5E1724]/10">
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <p className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.2em] text-[#5E1724]">
                  <MapPin className="w-3.5 h-3.5 text-[#785719]" />
                  <span>{copy.appellationsLabel}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {stats.appellations.map((appellation) => {
                  const count = appellationCounts.get(appellation) ?? 0;
                  return (
                    <Link
                      key={appellation}
                      href={`/shop?region=${encodeURIComponent(
                        regionMeta.region
                      )}&appellation=${encodeURIComponent(appellation)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#5E1724] text-[#190D10] hover:text-white border border-[#5E1724]/18 hover:border-[#5E1724] text-xs font-semibold transition-all shadow-2xs group"
                    >
                      <span>{appellation}</span>
                      <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded-full bg-[#FAF6F0] group-hover:bg-white/15 text-[#5E1724] group-hover:text-[#DFC078] transition-colors">
                        {count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Region Wines Grid */}
      <section className="container mx-auto px-4 md:px-8 max-w-7xl pt-7 sm:pt-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 sm:mb-6">
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
            {copy.gridHeading}
          </h2>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#66585B]">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#5E1724]" />
              <span className="hidden sm:inline">{copy.sortLabel}:</span>
            </span>
            <div className="min-w-[180px]">
              <WeVinoSelect
                ariaLabel={copy.sortLabel}
                value={sortBy}
                onChange={(val) => setSortBy(val as RegionSortKey)}
                size="sm"
                align="right"
                triggerClassName="rounded-xl bg-white border-[#5E1724]/18"
                options={(Object.keys(copy.sortOptions) as RegionSortKey[]).map((key) => ({
                  value: key,
                  label: copy.sortOptions[key],
                }))}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 items-stretch">
          {sortedWines.map((wine) => (
            <ProductCard key={wine.id} product={wineToProduct(wine)} />
          ))}
        </div>
      </section>

      {/* Bottom Horizontal Strip Linking to the Other 9 Regions */}
      <section className="container mx-auto px-4 md:px-8 max-w-7xl mt-14 sm:mt-16 pt-10 border-t border-[#5E1724]/12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-[10.5px] font-black uppercase tracking-[0.22em] text-[#785719] mb-1">
              {copy.otherEyebrow}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
              {copy.otherTitle}
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17] shrink-0"
          >
            <span>{copy.otherCta}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-3 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
          {otherRegions.map((item) => {
            const otherPrice =
              vatMode === "excl" ? item.minPriceExcl : item.minPriceIncl;
            return (
              <Link
                key={item.meta.slug}
                href={`/vins/${item.meta.slug}`}
                className={cn(
                  "group shrink-0 snap-start w-[225px] sm:w-[240px] rounded-2xl bg-white hover:bg-[#5E1724] border border-[#5E1724]/15 hover:border-[#5E1724] p-4 transition-all duration-200 shadow-2xs hover:shadow-md flex flex-col justify-between gap-3"
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider text-[#785719] group-hover:text-[#DFC078]">
                    <span>
                      {item.totalCuvees}{" "}
                      {lang === "de"
                        ? item.totalCuvees === 1
                          ? "Cuvée"
                          : "Cuvées"
                        : item.totalCuvees === 1
                        ? "cuvée"
                        : "cuvées"}{" "}
                      · {item.totalBottles} {copy.btlsShort}
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-bold text-[#190D10] group-hover:text-white leading-tight transition-colors">
                    {item.meta.name[lang]}
                  </h3>
                  <p className="text-[11px] text-[#66585B] group-hover:text-[#FAF6F0]/80 line-clamp-1">
                    {item.meta.tagline[lang]}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#5E1724]/10 group-hover:border-white/15">
                  <span className="font-mono text-xs font-extrabold text-[#5E1724] group-hover:text-[#DFC078]">
                    {copy.fromLabel} {formatRawPrice(otherPrice)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5E1724] group-hover:text-white transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
