"use client";

import { Wine, MapPin, Truck, ShieldCheck, Award, Clock } from "lucide-react";
import { useLocale } from "next-intl";
import type { WeVinoLang } from "@/store/useWeVinoStore";

export function WeVinoMarquee({ wineCount = 94 }: { wineCount?: number }) {
  const WINE_COUNT = wineCount > 0 ? wineCount : 94;
  const lang = useLocale() as WeVinoLang;

  const signals =
    lang === "nl"
      ? [
          { icon: Wine, label: `${WINE_COUNT} Exclusieve Wijnen op Stock` },
          { icon: Award, label: "Bordeaux Classés · Meursault 1er Cru" },
          { icon: MapPin, label: "Gratis Afhaling te Liedekerke" },
          { icon: Truck, label: "DPD Levering in 23 EU-landen (BE €12 · EU €29–€42)" },
          { icon: ShieldCheck, label: "Prijzen Excl. & Incl. 21% BTW" },
          { icon: Clock, label: "Gepassioneerd Wijnhuis Sinds 2007" },
        ]
      : lang === "en"
      ? [
          { icon: Wine, label: `${WINE_COUNT} Fine Wines in Real Stock` },
          { icon: Award, label: "Classified Bordeaux · Meursault 1er Cru" },
          { icon: MapPin, label: "Free Collection in Liedekerke" },
          { icon: Truck, label: "DPD Delivery Across 23 EU Countries (BE €12 · EU €29–€42)" },
          { icon: ShieldCheck, label: "Transparent Excl. & Incl. 21% VAT" },
          { icon: Clock, label: "Belgian Wine Passion Since 2007" },
        ]
      : lang === "de"
      ? [
          { icon: Wine, label: `${WINE_COUNT} Spitzenweine im Echtbestand` },
          { icon: Award, label: "Klassifizierte Bordeaux · Meursault 1er Cru" },
          { icon: MapPin, label: "Kostenlose Abholung in Liedekerke" },
          { icon: Truck, label: "DPD-Versand in 23 EU-Länder (BE €12 · EU €29–€42)" },
          { icon: ShieldCheck, label: "Klare Preise Exkl. & Inkl. 21% MwSt." },
          { icon: Clock, label: "Weinleidenschaft seit 2007" },
        ]
      : [
          { icon: Wine, label: `${WINE_COUNT} Grands Crus & Pépites en Stock` },
          { icon: Award, label: "Bordeaux Classés · Meursault 1er Cru" },
          { icon: MapPin, label: "Retrait Gratuit à Liedekerke" },
          { icon: Truck, label: "Livraison DPD dans 23 pays UE (BE €12 · UE €29–€42)" },
          { icon: ShieldCheck, label: "Prix Transparents HTVA & TVAC 21%" },
          { icon: Clock, label: "Caviste Passionné Depuis 2007" },
        ];

  const items = [...signals, ...signals];

  return (
    <div className="w-full overflow-hidden bg-[#4B121D] border-y border-[#DFC078]/35 py-3.5 relative z-20 shadow-sm">
      <div className="pointer-events-none absolute left-0 top-0 h-full w-20 z-10 bg-gradient-to-r from-[#4B121D] to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 h-full w-20 z-10 bg-gradient-to-l from-[#4B121D] to-transparent" />

      <div
        className="flex w-max whitespace-nowrap animate-infinite-scroll will-change-transform"
        style={{ animationDuration: "95s" }}
      >
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="flex items-center gap-7 mx-7 shrink-0">
              <div className="flex items-center gap-2.5">
                <Icon className="h-3.5 w-3.5 text-[#E8CFA0] shrink-0" strokeWidth={1.8} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF6F0]">
                  {item.label}
                </span>
              </div>
              <span className="text-[#E8CFA0]/65 text-base leading-none">·</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
