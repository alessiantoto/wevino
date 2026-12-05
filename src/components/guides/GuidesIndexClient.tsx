"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  PackageCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import type { GuideLocale, GuideSlug, LocalizedGuideText } from "@/lib/data/guides";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { formatRawPrice } from "@/utils/currency";

export interface GuideCardData {
  slug: GuideSlug;
  category: LocalizedGuideText;
  readingMinutes: number;
  title: LocalizedGuideText;
  subtitle: LocalizedGuideText;
  shopHref: string;
  totalCuvees: number;
  totalBottles: number;
  minPriceIncl: number;
  minPriceExcl: number;
}

interface GuidesIndexClientProps {
  initialLocale: GuideLocale;
  guides: GuideCardData[];
  totalCatalogCuvees: number;
  totalCatalogBottles: number;
}

const emptySubscribe = () => () => {};

export function GuidesIndexClient({
  initialLocale,
  guides,
  totalCatalogCuvees,
  totalCatalogBottles,
}: GuidesIndexClientProps) {
  const storeLang = useWeVinoStore((s) => s.lang);
  const setLang = useWeVinoStore((s) => s.setLang);
  const vatMode = useWeVinoStore((s) => s.vatMode);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (
      initialLocale === "nl" ||
      initialLocale === "en" ||
      initialLocale === "de"
    ) {
      setLang(initialLocale as WeVinoLang);
    }
  }, [initialLocale, setLang]);

  const lang: GuideLocale = mounted ? (storeLang as GuideLocale) : initialLocale;

  const copy =
    lang === "de"
      ? {
          breadcrumb: "Weinratgeber",
          eyebrow: "WEVINO WISSEN & SOMMELIER-LEITFÄDEN",
          title: "Wein-, Terroir- &",
          titleAccent: "Keller-Ratgeber",
          subtitle:
            "Fundiertes Fachwissen zu klassischen Herkünften, Kellerlagerung, Magnum-Reifung und Horeca-Einkauf – direkt verknüpft mit dem aktuellen Lagerbestand in Liedekerke.",
          readGuide: "Ratgeber lesen",
          openCatalog: "Gesamte Weinkarte öffnen",
          minRead: "Min. Lesezeit",
          cuveesLabel: "Cuvées",
          bottlesLabel: "Flaschen auf Lager",
          fromLabel: "Ab",
          vatLabel: vatMode === "excl" ? "exkl. MwSt." : "inkl. MwSt.",
          catalogCtaEyebrow: "DIREKT AB KELLER LIEDEKERKE",
          catalogCtaTitle: "Alle Cuvées nach Region, Jahrgang oder Preis filtern",
          catalogCtaBtn: "Weinkatalog entdecken",
        }
      : lang === "nl"
      ? {
          breadcrumb: "Wijngidsen",
          eyebrow: "WEVINO KENNIS & SOMMELIERGIDSEN",
          title: "Terroir-, Kelder- &",
          titleAccent: "Wijngidsen",
          subtitle:
            "Heldere achtergrond over klassieke herkomstgebieden, kelderbewaring, Magnum-rijping en Horeca-aankoop — rechtstreeks gekoppeld aan onze reële voorraad in Liedekerke.",
          readGuide: "Lees de gids",
          openCatalog: "Open volledige wijnkaart",
          minRead: "min leestijd",
          cuveesLabel: "cuvées",
          bottlesLabel: "flessen op stock",
          fromLabel: "Vanaf",
          vatLabel: vatMode === "excl" ? "excl. btw" : "incl. btw",
          catalogCtaEyebrow: "RECHTSTREEKS UIT LIEDEKERKE",
          catalogCtaTitle: "Filter alle cuvées op regio, jaargang of prijs",
          catalogCtaBtn: "Bekijk de wijnkaart",
        }
      : lang === "en"
      ? {
          breadcrumb: "Wine Guides",
          eyebrow: "WEVINO CELLAR & TERROIR JOURNAL",
          title: "Terroir, Cellar &",
          titleAccent: "Wine Guides",
          subtitle:
            "Accurate, domain-focused guides to classic appellations, cellar conservation, Magnum aging and Horeca sourcing — paired directly with live bottles in Liedekerke.",
          readGuide: "Read guide",
          openCatalog: "Open full wine list",
          minRead: "min read",
          cuveesLabel: "cuvées",
          bottlesLabel: "bottles in stock",
          fromLabel: "From",
          vatLabel: vatMode === "excl" ? "excl. VAT" : "incl. VAT",
          catalogCtaEyebrow: "DIRECT FROM LIEDEKERKE",
          catalogCtaTitle: "Filter every cuvée by region, vintage or format",
          catalogCtaBtn: "Explore wine catalog",
        }
      : {
          breadcrumb: "Guides & Terroirs",
          eyebrow: "CAHIERS ŒNOLOGIQUES WEVINO",
          title: "Guides Terroir, Cave &",
          titleAccent: "Service",
          subtitle:
            "Repères œnologiques fiables sur nos grandes régions, la conservation en cave, le vieillissement en Magnum et l'approvisionnement Horeca — reliés en direct à nos bouteilles disponibles à Liedekerke.",
          readGuide: "Lire le guide",
          openCatalog: "Ouvrir le catalogue complet",
          minRead: "min de lecture",
          cuveesLabel: "cuvées",
          bottlesLabel: "bouteilles en cave",
          fromLabel: "Dès",
          vatLabel: vatMode === "excl" ? "HTVA" : "TVAC",
          catalogCtaEyebrow: "EN STOCK RÉEL À LIEDEKERKE",
          catalogCtaTitle: "Parcourir et filtrer toute la carte des vins",
          catalogCtaBtn: "Explorer la cave",
        };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6F0] relative z-10 pb-20">
      {/* Editorial Header */}
      <section className="pt-4 sm:pt-7 md:pt-9 pb-8 sm:pb-12 bg-gradient-to-b from-[#FAF6F0] via-[#FAF6F0] to-[#F3ECE0] border-b border-[#5E1724]/12">
        <div className="container mx-auto px-4 md:px-8 max-w-7xl">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-widest text-[#66585B] mb-4 sm:mb-5"
          >
            <Link href="/" className="hover:text-[#5E1724] transition-colors">
              WeVino
            </Link>
            <ChevronRight className="w-3 h-3 opacity-60" />
            <span className="text-[#5E1724]">{copy.breadcrumb}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <p className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#785719]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{copy.eyebrow}</span>
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-bold text-[#190D10] tracking-tight leading-[1.04]">
                {copy.title}{" "}
                <span className="text-[#5E1724] italic">{copy.titleAccent}</span>
              </h1>
              <p className="text-sm sm:text-base text-[#3D3134] font-medium leading-relaxed">
                {copy.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#5E1724] text-[#FAF6F0] text-xs font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#DFC078]" />
                <span>
                  {guides.length} {copy.breadcrumb}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#5E1724]/15 text-[#190D10] text-xs font-bold">
                <PackageCheck className="w-3.5 h-3.5 text-[#176B4A]" />
                <span>
                  {totalCatalogCuvees} {copy.cuveesLabel} · {totalCatalogBottles}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Guides Grid */}
      <section className="container mx-auto px-4 md:px-8 max-w-7xl pt-8 sm:pt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {guides.map((guide, idx) => {
            const minPrice =
              vatMode === "excl" ? guide.minPriceExcl : guide.minPriceIncl;

            return (
              <article
                key={guide.slug}
                className="group rounded-3xl bg-white border border-[#5E1724]/14 hover:border-[#C8A253] p-6 sm:p-7 shadow-[0_8px_28px_-14px_rgba(20,6,9,0.08)] hover:shadow-[0_18px_40px_-16px_rgba(94,23,36,0.16)] transition-all duration-300 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0D7] border border-[#C8A253]/50 text-[10.5px] font-black uppercase tracking-[0.16em] text-[#5E1724]">
                      <span>0{idx + 1}</span>
                      <span className="text-[#785719]">·</span>
                      <span>{guide.category[lang]}</span>
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#66585B]">
                      <Clock className="w-3.5 h-3.5 text-[#785719]" />
                      <span>
                        {guide.readingMinutes} {copy.minRead}
                      </span>
                    </span>
                  </div>

                  <Link href={`/guides/${guide.slug}`} className="block">
                    <h2 className="font-editorial text-2xl sm:text-[1.7rem] font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors leading-snug">
                      {guide.title[lang]}
                    </h2>
                  </Link>

                  <p className="text-sm text-[#3D3134] leading-relaxed">
                    {guide.subtitle[lang]}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#5E1724]/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#5E1724]/12 text-[11px] font-bold text-[#190D10]">
                      <PackageCheck className="w-3.5 h-3.5 text-[#176B4A]" />
                      <span>
                        {guide.totalCuvees} {copy.cuveesLabel} ·{" "}
                        {guide.totalBottles} {copy.bottlesLabel}
                      </span>
                    </span>

                    {minPrice > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#5E1724]/12 text-[11px] font-mono font-bold text-[#5E1724]">
                        <Tag className="w-3 h-3 text-[#785719]" />
                        <span>
                          {copy.fromLabel} {formatRawPrice(minPrice)}{" "}
                          {copy.vatLabel}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-extrabold uppercase tracking-wider transition-colors"
                    >
                      <span>{copy.readGuide}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href={guide.shopHref}
                      className="text-xs font-bold text-[#5E1724] hover:text-[#3D0E17] underline underline-offset-4 decoration-[#C8A253]"
                    >
                      {copy.openCatalog}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom CTA Banner to Shop */}
        <div className="mt-12 sm:mt-16 rounded-3xl bg-[#5E1724] text-[#FAF6F0] p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[10.5px] font-black uppercase tracking-[0.22em] text-[#DFC078]">
              {copy.catalogCtaEyebrow}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-white">
              {copy.catalogCtaTitle}
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#FAF6F0] hover:bg-[#DFC078] text-[#190D10] text-xs font-extrabold uppercase tracking-wider transition-colors shrink-0"
          >
            <span>{copy.catalogCtaBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
