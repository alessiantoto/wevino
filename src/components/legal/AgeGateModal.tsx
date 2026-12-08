"use client";

import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { WeVinoLogo } from "@/components/layout/WeVinoLogo";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";

export function AgeGateModal() {
  const { ageVerified, setAgeVerified } = useWeVinoStore();
  const lang = useLocale() as WeVinoLang;
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Only show on /checkout so browsing Home, Shop, Product & Cart stays friction-free
  if (!mounted || ageVerified || !pathname?.includes("/checkout")) return null;

  const t = WEVINO_COPY[lang].ageGate;
  const statement =
    lang === "nl"
      ? "Ik ben 18 jaar of ouder"
      : lang === "en"
      ? "I am 18 years or older"
      : lang === "de"
      ? "Ich bin 18 Jahre oder älter"
      : "J'ai 18 ans ou plus";

  const yesLabel =
    lang === "nl" ? "Ja" : lang === "en" ? "Yes" : lang === "de" ? "Ja" : "Oui";
  const noLabel =
    lang === "nl" ? "Nee" : lang === "en" ? "No" : lang === "de" ? "Nein" : "Non";
  const backLabel =
    lang === "nl"
      ? "Terug naar de startpagina"
      : lang === "en"
      ? "Back to home"
      : lang === "de"
      ? "Zurück zur Startseite"
      : "Retour à l'accueil";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={statement}
        className="w-full max-w-sm rounded-2xl bg-white text-[#190D10] shadow-2xl border border-[#5E1724]/10 px-6 py-8 sm:px-8 text-center space-y-6"
      >
        <div className="flex justify-center">
          <WeVinoLogo variant="light" size="md" />
        </div>

        <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#190D10] leading-snug">
          {statement}
        </h2>

        {denied ? (
          <div className="space-y-4">
            <p className="p-3.5 rounded-xl bg-[#F8E9E6] border border-[#A8321E]/25 text-xs sm:text-sm text-[#7A1F12] font-medium leading-relaxed">
              {t.deniedMsg}
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-11 px-6 rounded-full border border-[#5E1724]/25 text-xs font-bold text-[#5E1724] hover:bg-[#FAF6F0] transition-colors"
            >
              {backLabel}
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setAgeVerified(true)}
              className="min-w-[112px] h-11 px-6 rounded-full bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {yesLabel}
            </button>
            <button
              type="button"
              onClick={() => setDenied(true)}
              className="min-w-[112px] h-11 px-6 rounded-full bg-white hover:bg-[#FAF6F0] text-[#190D10] border border-[#5E1724]/25 font-bold text-sm transition-colors cursor-pointer"
            >
              {noLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
