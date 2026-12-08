"use client";

import { useState, useEffect, useRef } from "react";
import { Locale } from "@/store/useRegionStore";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Check, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from "@/i18n/routing";
import Image from "next/image";

const languages: { code: Locale; label: string; flag: string }[] = [
  { code: "fr", label: "Français", flag: "https://flagcdn.com/w80/fr.png" },
  { code: "nl", label: "Nederlands", flag: "https://flagcdn.com/w80/nl.png" },
  { code: "en", label: "English", flag: "https://flagcdn.com/w80/gb.png" },
  { code: "de", label: "Deutsch", flag: "https://flagcdn.com/w80/de.png" },
];

const languageTitle: Record<string, string> = {
  fr: "Langue",
  nl: "Taal",
  de: "Sprache",
  en: "Language",
};

export function RegionSwitcher({ variant = 'dark', compact = false }: { variant?: 'dark' | 'light', compact?: boolean }) {
  const locale = useLocale() as Locale;
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!mounted) return null;

  const currentLang = languages.find(l => l.code === locale) || languages[0];

  const handleLocaleChange = (newLocale: Locale) => {
    setIsOpen(false);
    // next-intl's router handles prefixing and pathname preservation automatically
    router.push(pathname, { locale: newLocale });
  };

  return (
    <div className="relative w-full">
      {/* Premium Trigger - Minimalist with Rectangular Flag */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between rounded-[2rem] transition-all active:scale-[0.98] group text-left ${
          compact 
            ? 'px-3 py-2 w-auto' 
            : 'px-5 py-3 w-full'
        } ${
          variant === 'dark' 
            ? 'bg-white/[0.03] border border-white/10 hover:border-primary/50' 
            : compact ? 'bg-transparent hover:bg-zinc-100' : 'bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 shadow-sm'
        }`}
        style={{ willChange: "transform" }}
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-6 h-4 sm:w-7 sm:h-[18px] rounded-[3px] overflow-hidden border border-black/10 relative shrink-0 shadow-xs">
             <Image 
               src={currentLang.flag} 
               alt={currentLang.label}
               width={28}
               height={18}
               unoptimized
               className="w-full h-full object-cover"
             />
          </div>
          <div className="flex flex-col items-start">
             <span className={`font-black uppercase tracking-wider leading-none ${compact ? 'text-xs sm:text-sm' : 'text-sm font-heading'} ${variant === 'dark' ? 'text-white' : 'text-black'}`}>
               {compact ? currentLang.code : currentLang.label}
             </span>
             {!compact && (
               <span className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${variant === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>
                 {languageTitle[locale] || "Language"}
               </span>
             )}
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 ml-2 transition-transform duration-500 ${isOpen ? "rotate-180 text-[#4A5D23]" : "text-zinc-500"}`} />
      </button>

      {/* Modern Overlay - Pop-up on Desktop, Inline on Mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            style={{ willChange: "transform, opacity", originY: 0 }}
            className={`overflow-hidden backdrop-blur-2xl rounded-[2rem] mt-3 border 
              lg:absolute lg:top-full lg:right-0 lg:mt-4 lg:w-[320px] lg:z-[100] lg:shadow-[0_20px_50px_rgba(0,0,0,0.5)]
              ${variant === 'dark' ? 'bg-[#0a0a0a]/95 border-white/10' : 'bg-white border-zinc-200 shadow-2xl'}`}
          >
            <div className="p-4 flex flex-col gap-6">
               {/* Language Section */}
               <div className="px-2 pt-2">
                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#4A5D23] mb-4">{languageTitle[locale] || "Language"}</p>
                 <div className="grid grid-cols-1 gap-2">
                   {languages.map((lang) => {
                     const isSelected = locale === lang.code;
                     return (
                     <button
                       key={lang.code}
                       onClick={() => handleLocaleChange(lang.code)}
                       className={`flex items-center justify-between px-5 py-3 rounded-2xl transition-all ${
                         isSelected 
                          ? "bg-[#4A5D23] text-black" 
                          : variant === 'dark' 
                            ? "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                            : "bg-zinc-50 text-zinc-500 hover:bg-zinc-100 hover:text-black"
                       }`}
                     >
                       <div className="flex items-center gap-4">
                          <Image 
                            src={lang.flag} 
                            alt={lang.label} 
                            width={24}
                            height={16}
                            unoptimized
                            className="w-6 h-4 rounded-sm object-cover border border-black/10" 
                          />
                          <span className="text-sm font-black uppercase tracking-widest">{lang.label}</span>
                       </div>
                       {isSelected && <Check className="w-4 h-4" strokeWidth={3} />}
                     </button>
                   )})}
                 </div>
               </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
