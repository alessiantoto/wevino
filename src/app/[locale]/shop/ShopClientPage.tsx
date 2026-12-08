"use client";

import { Suspense } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ChevronRight, FileDown } from "lucide-react";
import { Link } from "@/i18n/routing";
import { SommelierCatalog } from "@/components/shop/SommelierCatalog";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import {
  WEVINO_WINES,
  WINE_REGIONS,
  type WineColor,
  type WineEntry,
  type WineRegion,
} from "@/lib/data/wines";

const DE_SHOP_COPY = {
  nav: {
    home: "Startseite",
    catalog: "Weinkeller",
  },
  catalog: {
    eyebrow: "KELLER LIEDEKERKE · LIVE-BESTAND",
    title: "Die WeVino",
    titleAccent: "Weinkarte",
    subtitle:
      "Klimatisiert gelagerte Grands Crus und Terroir-Weine mit transparenter Angabe exkl. & inkl. 21 % MwSt.",
  },
};

function ShopContent({ wines }: { wines: WineEntry[] }) {
  const searchParams = useSearchParams();
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const { vatMode, businessConfig } = useWeVinoStore();
  const copyMap = WEVINO_COPY as Record<string, (typeof WEVINO_COPY)["fr"]>;
  const localizedCopy = copyMap[lang];
  const t =
    localizedCopy?.catalog ?? (lang === "de" ? DE_SHOP_COPY.catalog : WEVINO_COPY.fr.catalog);
  const nav =
    localizedCopy?.nav ?? (lang === "de" ? DE_SHOP_COPY.nav : WEVINO_COPY.fr.nav);

  const initialRegion = (searchParams.get("region") || "all") as WineRegion | "all";
  const initialCountry = searchParams.get("country") || "all";
  const initialAppellation = searchParams.get("appellation") || "all";
  const initialFormat = searchParams.get("format") || "all";
  const initialColor = (searchParams.get("color") || "all") as WineColor | "all";
  const initialVintage = searchParams.get("vintage") || "all";
  const initialSearch = searchParams.get("q") || "";
  const initialRareOnly = searchParams.get("rare") === "1";
  const initialInStockOnly = searchParams.get("stock") === "1";
  const initialSort = searchParams.get("sort") || "featured";
  const initialView = searchParams.get("view") === "table" ? "table" : "grid";
  const initialPage = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);

  const liveWines = wines.length > 0 ? wines : WEVINO_WINES;
  const totalBottles = liveWines.reduce((acc, w) => acc + w.stock, 0);

  const cellarStatDesktop =
    lang === "nl"
      ? "Flessen op stock"
      : lang === "en"
      ? "Bottles in stock"
      : lang === "de"
      ? "Flaschen auf Lager"
      : "Bouteilles en cave";
  const regionsLabel =
    lang === "nl"
      ? "Regio's"
      : lang === "en"
      ? "Regions"
      : lang === "de"
      ? "Regionen"
      : "Régions";
  const pdfLabel =
    lang === "nl"
      ? "Volledige wijnlijst downloaden (PDF)"
      : lang === "en"
      ? "Download full wine list (PDF)"
      : lang === "de"
      ? "Komplette Weinkarte (PDF)"
      : "Télécharger la liste complète (PDF)";

  return (
    <div className="flex flex-col min-h-screen bg-transparent relative z-10 pb-20">
      <section className="pt-2.5 sm:pt-5 md:pt-6 pb-3.5 sm:pb-5 border-b border-[#5E1724]/10">
        <div className="container mx-auto px-4 md:px-8 max-w-7xl">
          <nav className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#66585B] min-w-0 mb-1.5 sm:mb-2.5">
            <Link href="/" className="hover:text-[#5E1724] transition-colors shrink-0">
              {nav.home}
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <span className="text-[#5E1724] truncate">{nav.catalog}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="w-full max-w-2xl">
              <p className="hidden md:block text-[10.5px] font-black uppercase tracking-[0.2em] text-[#785719] mb-1">
                {t.eyebrow.replace("Liedekerke", businessConfig.city).replace("LIEDEKERKE", businessConfig.city.toUpperCase())}
              </p>
              <h1 className="font-editorial text-[1.75rem] sm:text-4xl md:text-5xl font-bold text-[#190D10] tracking-tight leading-[1.06]">
                {t.title}{" "}
                <span className="text-[#5E1724] italic">{t.titleAccent}</span>
              </h1>
              <p className="hidden sm:block text-sm md:text-base text-[#3D3134] font-medium mt-2 leading-relaxed max-w-xl">
                {t.subtitle}
              </p>
              <div className="mt-3.5 sm:mt-4 w-full md:max-w-xl">
                <a
                  href={`/api/wine-list?lang=${lang}&vat=${vatMode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full flex items-center justify-between gap-3 min-h-[52px] px-4 sm:px-5 py-3 rounded-xl border border-[#5E1724]/25 bg-white hover:bg-[#5E1724] text-[#190D10] hover:text-white transition-colors no-underline shadow-xs"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#5E1724]/8 group-hover:bg-white/15 text-[#5E1724] group-hover:text-[#DFC078] flex items-center justify-center shrink-0 transition-colors">
                      <FileDown className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-bold truncate">{pdfLabel}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#5E1724] group-hover:text-[#E8CFA0] shrink-0 transition-colors">
                    <span>{liveWines.length} · PDF</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-5 bg-[#FAF6F0]/90 border border-[#5E1724]/15 rounded-xl px-5 py-3.5 shadow-[0_8px_24px_-12px_rgba(20,6,9,0.08)] shrink-0">
              <div>
                <p className="font-mono text-2xl font-black text-[#5E1724] leading-none">
                  {liveWines.length}
                </p>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#66585B] mt-1.5">
                  {lang === "nl" ? "Wijnen" : lang === "en" ? "Wines" : lang === "de" ? "Weine" : "Cuvées"}
                </p>
              </div>
              <div className="w-px h-9 bg-[#5E1724]/15" />
              <div>
                <p className="font-mono text-2xl font-black text-[#190D10] leading-none">
                  {totalBottles}
                </p>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#66585B] mt-1.5">
                  {cellarStatDesktop}
                </p>
              </div>
              <div className="w-px h-9 bg-[#5E1724]/15" />
              <div>
                <p className="font-mono text-2xl font-black text-[#B38632] leading-none">
                  {WINE_REGIONS.length}
                </p>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#66585B] mt-1.5">
                  {regionsLabel}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 md:px-8 max-w-7xl pt-3 sm:pt-5">
        <SommelierCatalog
          wines={liveWines}
          initialRegion={initialRegion}
          initialCountry={initialCountry}
          initialAppellation={initialAppellation}
          initialFormat={initialFormat}
          initialColor={initialColor}
          initialVintage={initialVintage}
          initialSearch={initialSearch}
          initialRareOnly={initialRareOnly}
          initialInStockOnly={initialInStockOnly}
          initialSort={initialSort}
          initialView={initialView}
          initialPage={initialPage}
        />
      </div>
    </div>
  );
}

export function ShopClientPage({ wines }: { wines: WineEntry[] }) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ShopContent wines={wines} />
    </Suspense>
  );
}
