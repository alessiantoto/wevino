"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Phone } from "lucide-react";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { buildTelHref } from "@/lib/wevino-config-types";

export function StickyContactBar() {
  const [isVisible, setIsVisible] = useState(false);
  const lang = useLocale() as WeVinoLang;
  const biz = useWeVinoStore((s) => s.businessConfig);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const scrollPosition = window.scrollY + window.innerHeight;
      const threshold = document.documentElement.scrollHeight - 300;

      if (scrollY > 200 && scrollPosition < threshold) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const label =
    lang === "nl"
      ? "Direct B2B Contact"
      : lang === "en"
      ? "Direct Trade Desk"
      : lang === "de"
      ? "Direkter B2B-Kontakt"
      : "Devis B2B Direct";

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-out ${
        isVisible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-8 scale-95 pointer-events-none"
      }`}
    >
      <a
        href={buildTelHref(biz.phone)}
        className="flex items-center gap-3.5 px-5 py-2.5 bg-[#4B121D] border border-[#E5C67D]/45 rounded-full shadow-[0_10px_36px_rgba(20,6,9,0.45)] text-white hover:bg-[#3D0E17] transition-all group"
      >
        <div className="w-9 h-9 rounded-full bg-[#E5C67D] flex items-center justify-center shrink-0">
          <Phone className="w-4 h-4 text-[#190D10]" />
        </div>
        <div className="flex flex-col pr-1.5">
          <span className="text-[9.5px] font-black tracking-[0.2em] uppercase text-[#E8CFA0] leading-none mb-1">
            {label}
          </span>
          <span className="font-mono text-sm font-bold tracking-wide leading-none whitespace-nowrap">
            {biz.phone}
          </span>
        </div>
      </a>
    </div>
  );
}
