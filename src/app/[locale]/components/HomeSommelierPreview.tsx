"use client";

import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { ArrowRight } from "lucide-react";
import { SommelierCatalog } from "@/components/shop/SommelierCatalog";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import type { WineEntry } from "@/lib/data/wines";

export function HomeSommelierPreview({ wines }: { wines?: WineEntry[] }) {
  const lang = useLocale() as WeVinoLang;
  const t = WEVINO_COPY[lang].catalog;
  const liveWines = wines && wines.length > 0 ? wines : [];

  const ctaLabel =
    lang === "nl"
      ? `Bekijk alle ${liveWines.length} wijnen in de kelder`
      : lang === "en"
      ? `Explore all ${liveWines.length} cellar cuvées`
      : `Explorer les ${liveWines.length} cuvées de la cave`;

  return (
    <section className="w-full py-14 sm:py-20 bg-[#FAF6F0]">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#5E1724] mb-2">
              {t.eyebrow}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] leading-tight">
              {t.title}{" "}
              <span className="text-[#5E1724] italic">{t.titleAccent}</span>
            </h2>
            <p className="text-sm sm:text-base text-[#3D3134] font-medium mt-2.5 leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-extrabold uppercase tracking-wider shadow-md transition-all w-fit shrink-0"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4 text-[#DFC078]" />
          </Link>
        </div>

        <SommelierCatalog wines={liveWines} previewLimit={6} isPreview />

        <div className="text-center pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-white border border-[#5E1724]/25 hover:border-[#5E1724] text-[#5E1724] font-black text-xs uppercase tracking-widest shadow-sm transition-all"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
