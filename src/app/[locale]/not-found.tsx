"use client";

import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { motion } from "framer-motion";
import { ArrowLeft, Home, Wine } from "lucide-react";
import type { WeVinoLang } from "@/store/useWeVinoStore";

export default function NotFound() {
  const lang = useLocale() as WeVinoLang;

  const copy = {
    fr: {
      badge: "404 · Cuvée Introuvable",
      titleStart: "Cette bouteille n'est plus",
      titleHighlight: "en cave.",
      subtitle:
        "La page recherchée a été déplacée ou ce millésime est épuisé. Découvrez nos 95+ références disponibles en stock réel.",
      ctaShop: "Carte des Vins",
      ctaHome: "Accueil",
      ctaBack: "Retour",
    },
    nl: {
      badge: "404 · Pagina Niet Gevonden",
      titleStart: "Deze fles ligt niet meer",
      titleHighlight: "in de kelder.",
      subtitle:
        "De opgevraagde pagina werd verplaatst of deze jaargang is uitverkocht. Ontdek meer dan 95 topwijnen op actuele voorraad.",
      ctaShop: "Wijnkaart",
      ctaHome: "Startpagina",
      ctaBack: "Terug",
    },
    en: {
      badge: "404 · Cellar Page Not Found",
      titleStart: "This bottle is no longer",
      titleHighlight: "in the cellar.",
      subtitle:
        "The page you are looking for has moved or this vintage is sold out. Explore 95+ fine wines currently in stock.",
      ctaShop: "Wine List",
      ctaHome: "Home",
      ctaBack: "Go Back",
    },
    de: {
      badge: "404 · Seite nicht gefunden",
      titleStart: "Diese Flasche liegt nicht mehr",
      titleHighlight: "im Weinkeller.",
      subtitle:
        "Die gesuchte Seite wurde verschoben oder dieser Jahrgang ist ausverkauft. Entdecken Sie über 95 Spitzenweine im Echtbestand.",
      ctaShop: "Weinkarte",
      ctaHome: "Startseite",
      ctaBack: "Zurück",
    },
  }[lang];

  return (
    <div className="min-h-[80vh] bg-[#FAF6F0] flex flex-col items-center justify-center p-6 text-center overflow-hidden relative selection:bg-[#5E1724] selection:text-white">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_rgba(244,237,226,0.9)_100%)]" />
        <div className="absolute top-[-10%] right-[-5%] w-[520px] h-[520px] rounded-full bg-[#5E1724]/[0.05] blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[460px] h-[460px] rounded-full bg-[#C9A875]/[0.12] blur-[100px]" />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[32vw] font-editorial font-bold text-[#5E1724]/[0.04] italic tracking-tighter leading-none pointer-events-none select-none">
        404
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-2xl w-full flex flex-col items-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#5E1724]/15 text-[#5E1724] text-[10px] sm:text-xs font-black tracking-[0.2em] uppercase mb-7 shadow-sm">
          <Wine className="w-3.5 h-3.5 text-[#5E1724]" />
          {copy.badge}
        </div>

        <h1 className="font-editorial text-4xl sm:text-6xl font-bold text-[#190D10] tracking-tight leading-[1.1] mb-5">
          {copy.titleStart}{" "}
          <span className="text-[#5E1724] italic">{copy.titleHighlight}</span>
        </h1>

        <p className="text-[#3D3134] text-base md:text-lg mb-10 font-medium max-w-lg mx-auto leading-relaxed">
          {copy.subtitle}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <Link
            href="/shop"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 bg-[#5E1724] text-[#FAF6F0] font-bold uppercase tracking-wider text-xs rounded-xl hover:bg-[#4B121D] transition-all active:scale-95 shadow-md"
          >
            <Wine className="w-4 h-4 text-[#E5C67D]" />
            {copy.ctaShop}
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 bg-white border border-[#5E1724]/20 text-[#190D10] font-bold uppercase tracking-wider text-xs rounded-xl hover:bg-[#F4EDE2] transition-all active:scale-95 shadow-sm"
          >
            <Home className="w-4 h-4 text-[#5E1724]" />
            {copy.ctaHome}
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-transparent border border-[#5E1724]/15 text-[#3D3134] font-bold uppercase tracking-wider text-xs rounded-xl hover:bg-white/60 transition-all active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {copy.ctaBack}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
