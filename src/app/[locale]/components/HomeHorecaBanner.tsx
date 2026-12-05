"use client";

import { Link } from "@/i18n/routing";
import { ArrowRight, Building2, FileDown } from "lucide-react";
import { useWeVinoStore } from "@/store/useWeVinoStore";

export function HomeHorecaBanner() {
  const { lang, vatMode } = useWeVinoStore();

  const copy = {
    fr: {
      badge: "HORECA · SOMMELIERS · B2B",
      title: "Carte des Vins Pro & Cadeaux d'Affaires",
      sub: "Tarifs HTVA clairs, facturation belge et allocations sur mesure pour restaurants et entreprises.",
      ctaPrimary: "Découvrir l'offre HoReCa",
      ctaPdf: "Télécharger la carte (PDF)",
      ctaWa: "Devis WhatsApp",
      waText: "Bonjour, je souhaite obtenir des informations pour une commande HoReCa / B2B WeVino.",
    },
    nl: {
      badge: "HORECA · SOMMELIERS · B2B",
      title: "Professionele Wijnkaart & Relatiegeschenken",
      sub: "Transparante prijzen excl. BTW, Belgische facturatie en maatwerkallocaties voor horeca en bedrijven.",
      ctaPrimary: "Bekijk HoReCa-aanbod",
      ctaPdf: "Wijnlijst downloaden (PDF)",
      ctaWa: "B2B Offerte",
      waText: "Dag, ik wens informatie over het HoReCa / B2B-aanbod en exclusieve BTW-prijzen bij WeVino.",
    },
    en: {
      badge: "HORECA · SOMMELIERS · TRADE",
      title: "Hospitality Wine Lists & Corporate Gifting",
      sub: "Transparent Excl. VAT pricing, Belgian B2B invoicing and bespoke cellar allocations.",
      ctaPrimary: "Explore Trade & HoReCa",
      ctaPdf: "Download wine list (PDF)",
      ctaWa: "B2B Quote",
      waText: "Hello, I would like information regarding WeVino HoReCa / B2B trade pricing.",
    },
    de: {
      badge: "HORECA · SOMMELIERS · B2B",
      title: "Profi-Weinkarten & Firmengeschenke",
      sub: "Transparente Preise Exkl. MwSt., belgische B2B-Rechnungsstellung und maßgeschneiderte Allokationen.",
      ctaPrimary: "HoReCa & B2B entdecken",
      ctaPdf: "Weinkarte (PDF)",
      ctaWa: "B2B-Angebot",
      waText: "Hallo, ich möchte Informationen zu den HoReCa- / B2B-Preisen bei WeVino.",
    },
  }[lang];

  return (
    <section className="py-6 sm:py-10 bg-[#FAF6F0]">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="relative rounded-xl bg-[#4B121D] text-[#FAF6F0] border border-[#C8A253]/35 p-6 sm:p-8 lg:p-10 overflow-hidden shadow-[0_14px_36px_-14px_rgba(75,18,29,0.45)]">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#E5C67D]/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-[#E8CFA0] mb-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>{copy.badge}</span>
              </div>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-white leading-tight">
                {copy.title}
              </h2>
              <p className="text-sm sm:text-base text-[#EFE8DC] mt-2 leading-relaxed">
                {copy.sub}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <Link
                href="/horeca"
                className="group inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-lg bg-gradient-to-r from-[#C8A253] to-[#E5C67D] hover:brightness-105 text-[#140609] text-xs font-extrabold uppercase tracking-wider transition-all shadow-sm"
              >
                <span>{copy.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={`/api/wine-list?lang=${lang}&vat=${vatMode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3.5 rounded-lg bg-white/10 hover:bg-white/18 border border-[#E5C67D]/45 text-[#FAF6F0] text-xs font-bold transition-colors no-underline"
              >
                <FileDown className="w-4 h-4 text-[#E5C67D] shrink-0" />
                <span>{copy.ctaPdf}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
