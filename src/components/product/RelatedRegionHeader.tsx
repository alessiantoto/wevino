"use client";

import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useWeVinoStore } from "@/store/useWeVinoStore";

export function RelatedRegionHeader({ region }: { region: string }) {
  const lang = useWeVinoStore((s) => s.lang) as "fr" | "nl" | "en" | "de";

  const heading =
    lang === "nl"
      ? "Uit dezelfde regio"
      : lang === "en"
      ? "From the same region"
      : lang === "de"
      ? "Aus derselben Region"
      : "Dans la même région";

  const viewAll =
    lang === "nl"
      ? "Alles bekijken"
      : lang === "en"
      ? "View all"
      : lang === "de"
      ? "Alle anzeigen"
      : "Tout voir";

  return (
    <div className="flex items-center justify-between mb-7 pt-8 border-t border-[#5E1724]/10">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#5E1724] mb-1">
          {region}
        </p>
        <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#190D10]">
          {heading}
        </h2>
      </div>
      <Link
        href={`/shop?region=${encodeURIComponent(region)}`}
        className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:underline"
      >
        <span>{viewAll}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
