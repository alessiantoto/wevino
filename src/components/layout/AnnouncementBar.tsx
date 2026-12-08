"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { ChevronDown, Globe, Truck, Wine } from "lucide-react";
import {
  useWeVinoStore,
  type StoreShippingConfig,
  type WeVinoLang,
} from "@/store/useWeVinoStore";
import { mapPlatformShippingConfig } from "@/components/layout/LocaleStoreSync";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import type { ShippingPlatformConfig } from "@/app/actions/shipping";

interface AnnouncementBarProps {
  initialConfig?: ShippingPlatformConfig;
}

const LANG_OPTIONS: { code: WeVinoLang; short: string; label: string }[] = [
  { code: "fr", short: "FR", label: "Français" },
  { code: "nl", short: "NL", label: "Nederlands" },
  { code: "en", short: "EN", label: "English" },
  { code: "de", short: "DE", label: "Deutsch" },
];

export function formatFreeShippingAnnouncement(
  thresholdEur: number,
  lang: WeVinoLang
): string {
  const formattedAmount = Number.isInteger(thresholdEur)
    ? String(thresholdEur)
    : thresholdEur.toFixed(2).replace(".", ",");

  if (lang === "nl") {
    return `Gratis vanaf €${formattedAmount} enkel in België · Andere landen op aanvraag`;
  }
  if (lang === "en") {
    return `Free from €${formattedAmount} in Belgium only · Other countries on request`;
  }
  if (lang === "de") {
    return `Gratis ab €${formattedAmount} nur in Belgien · Andere Länder auf Anfrage`;
  }
  return `Gratuit dès ${formattedAmount} € en Belgique uniquement · Autres pays sur demande`;
}

export function buildAnnouncementMessages(
  cfg: StoreShippingConfig,
  lang: WeVinoLang
): string[] {
  const base = WEVINO_COPY[lang].announcement;
  const customLine = cfg.announcementCustomText?.[lang]?.trim();

  if (customLine) {
    return [customLine, base[0], base[2]];
  }

  if (
    cfg.freeShippingEnabled &&
    cfg.announcementShowFreeShipping &&
    cfg.freeShippingThresholdEur > 0
  ) {
    return [
      formatFreeShippingAnnouncement(cfg.freeShippingThresholdEur, lang),
      base[0],
      base[2],
    ];
  }

  return [...base];
}

export function AnnouncementBar({ initialConfig }: AnnouncementBarProps) {
  const lang = useLocale() as WeVinoLang;
  const setLang = useWeVinoStore((s) => s.setLang);
  const vatMode = useWeVinoStore((s) => s.vatMode);
  const toggleVatMode = useWeVinoStore((s) => s.toggleVatMode);
  const storeShippingConfig = useWeVinoStore((s) => s.shippingConfig);
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(0);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const effectiveConfig = useMemo(
    () => (mounted ? storeShippingConfig : mapPlatformShippingConfig(initialConfig)),
    [mounted, storeShippingConfig, initialConfig]
  );

  const messages = useMemo(
    () => buildAnnouncementMessages(effectiveConfig, lang),
    [effectiveConfig, lang]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [messages.length]);

  const activeIndex = index % messages.length;
  const targetHref = activeIndex === 2 ? "/horeca" : "/shop";
  const showTruckIcon =
    activeIndex === 0 &&
    ((effectiveConfig.freeShippingEnabled &&
      effectiveConfig.announcementShowFreeShipping &&
      effectiveConfig.freeShippingThresholdEur > 0) ||
      Boolean(effectiveConfig.announcementCustomText?.[lang]?.trim()));

  const vatLabel =
    vatMode === "incl"
      ? lang === "nl"
        ? "Incl. btw"
        : lang === "en"
          ? "Incl. VAT"
          : lang === "de"
            ? "Inkl. MwSt."
            : "TVAC"
      : lang === "nl"
        ? "Excl. btw"
        : lang === "en"
          ? "Excl. VAT"
          : lang === "de"
            ? "Exkl. MwSt."
            : "HTVA";

  return (
    <div className="w-full bg-[#4B121D] text-[#FAF6F0] border-b border-[#DFC078]/25 pointer-events-auto select-none">
      <div className="container mx-auto max-w-7xl px-3 sm:px-4 md:px-8 h-9 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center">
        {/* Left spacer to keep center announcement visually balanced on desktop */}
        <div className="hidden lg:block" />

        {/* Centered Announcement */}
        <div className="flex items-center justify-center min-w-0">
          <Link
            href={targetHref}
            className="inline-flex items-center justify-center gap-2 text-xs font-semibold tracking-wide text-[#FAF6F0] hover:text-[#F2DA9C] transition-colors truncate max-w-full"
          >
            {showTruckIcon || activeIndex === 1 ? (
              <Truck className="w-3.5 h-3.5 text-[#E8CFA0] shrink-0" />
            ) : (
              <Wine className="w-3.5 h-3.5 text-[#E8CFA0] shrink-0" />
            )}
            <span className="truncate">{messages[activeIndex]}</span>
          </Link>
        </div>

        {/* Desktop Utility Controls (VAT + Language) cleanly tucked in top bar */}
        <div className="hidden lg:flex items-center justify-end gap-3 text-[11px] font-semibold text-[#F2DA9C]">
          <button
            type="button"
            onClick={toggleVatMode}
            suppressHydrationWarning
            title={
              lang === "nl"
                ? "Wissel Incl. btw / Excl. btw"
                : lang === "en"
                  ? "Switch Incl. VAT / Excl. VAT"
                  : lang === "de"
                    ? "Inkl. MwSt. / Exkl. MwSt. wechseln"
                    : "Basculer TVAC / HTVA"
            }
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap tracking-wide min-w-[54px] text-right"
          >
            {mounted ? vatLabel : lang === "de" ? "MwSt. inkl." : lang === "en" ? "Incl. VAT" : lang === "nl" ? "Incl. btw" : "TVAC"}
          </button>

          <span className="w-px h-3 bg-[#DFC078]/30" aria-hidden="true" />

          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer uppercase tracking-wider"
            >
              <Globe className="w-3 h-3 opacity-85" />
              <span>{lang}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${langOpen ? "rotate-180" : ""
                  }`}
              />
            </button>

            {langOpen && (
              <div className="absolute right-0 top-[calc(100%+6px)] w-36 rounded-lg bg-white border border-[#5E1724]/15 shadow-lg p-1 z-[120] text-[#190D10]">
                {LANG_OPTIONS.map((opt) => {
                  const active = lang === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setLang(opt.code);
                        setLangOpen(false);
                        router.replace(pathname, { locale: opt.code });
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer text-left ${active
                          ? "bg-[#EFE6D8] text-[#5E1724] font-bold"
                          : "hover:bg-[#FAF6F0] font-medium"
                        }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10px] font-bold uppercase opacity-70">
                        {opt.short}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
