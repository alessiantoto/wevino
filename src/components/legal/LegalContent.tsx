"use client";

import { motion } from "framer-motion";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { ChevronLeft, Wine } from "lucide-react";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";

interface LegalContentProps {
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export function LegalContent({ title, lastUpdated, children }: LegalContentProps) {
  const lang = useLocale() as WeVinoLang;
  const biz = useWeVinoStore((s) => s.businessConfig);
  const backLabel =
    lang === "nl"
      ? "Terug naar de kelder"
      : lang === "en"
      ? "Back to cellar"
      : lang === "de"
      ? "Zurück zum Weinkeller"
      : "Retour à la cave";
  const updatedLabel =
    lang === "nl"
      ? "Laatst bijgewerkt"
      : lang === "en"
      ? "Last updated"
      : lang === "de"
      ? "Zuletzt aktualisiert"
      : "Dernière mise à jour";
  const countryLabel =
    lang === "nl"
      ? "België"
      : lang === "en"
      ? "Belgium"
      : lang === "de"
      ? "Belgien"
      : "Belgique";
  const bcePlaceholder =
    lang === "nl"
      ? "In te vullen"
      : lang === "en"
      ? "To be completed"
      : lang === "de"
      ? "Wird ergänzt"
      : "À compléter";
  const bceValue = biz.bceNumber || process.env.NEXT_PUBLIC_WEVINO_BCE || bcePlaceholder;
  const bceLabel =
    lang === "nl"
      ? "KBO / BTW"
      : lang === "en"
      ? "Company Reg. (BCE/KBO)"
      : lang === "de"
      ? "Unternehmensnr. (ZDU/KBO)"
      : "N° BCE / KBO";

  return (
    <div className="min-h-screen pt-4 md:pt-8 pb-20 relative overflow-hidden bg-[#FAF6F0]">
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mx-auto"
        >
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 mb-7 text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-[#5E1724] hover:text-[#3D0E17] transition-colors group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>{backLabel}</span>
          </Link>

          <div className="bg-white rounded-3xl shadow-[0_12px_40px_rgba(20,6,9,0.06)] overflow-hidden border border-[#5E1724]/12">
            <div className="px-6 pt-8 pb-6 md:px-14 md:pt-12 md:pb-8 border-b border-[#5E1724]/10">
              <div className="flex items-center gap-2 mb-4">
                <Wine className="w-4 h-4 text-[#5E1724]" />
                <span className="text-xs font-black uppercase tracking-[0.16em] text-[#5E1724]">
                  {biz.brandName} · {biz.city}, {countryLabel}
                </span>
              </div>
              <h1 className="font-editorial text-3xl md:text-5xl font-bold text-[#190D10] leading-tight mb-4">
                {title}
              </h1>
              <div className="h-[2px] w-16 rounded-full mb-4 bg-[#5E1724]" />
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#3F3135]">
                <p>
                  {updatedLabel}: <span className="text-[#190D10]">{lastUpdated}</span>
                </p>
                <p>
                  {bceLabel}: <span className="text-[#190D10]">{bceValue}</span>
                </p>
              </div>
            </div>

            <div className="px-6 py-7 md:px-14 md:py-11">
              <div className="wevino-legal max-w-none">{children}</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
