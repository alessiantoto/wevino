"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Navigation, ExternalLink, Copy, Check, X } from "lucide-react";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { cn } from "@/lib/utils";

interface LocationLauncherProps {
  label?: string;
  className?: string;
  variant?: "button" | "link" | "dark-link";
}

function GoogleMapsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <path
        d="M12 2.25c-3.73 0-6.75 3.02-6.75 6.75 0 4.63 5.74 11.2 6.32 11.86a.58.58 0 0 0 .86 0c.58-.66 6.32-7.23 6.32-11.86 0-3.73-3.02-6.75-6.75-6.75Z"
        fill="#EA4335"
      />
      <path
        d="M12 2.25a6.75 6.75 0 0 0-6.75 6.75c0 1.44.45 2.77 1.22 3.87L12 7.25V2.25Z"
        fill="#4285F4"
      />
      <path
        d="M12 7.25 6.47 12.87c.95 1.37 2.26 2.9 3.43 4.26l2.1-4.88V7.25Z"
        fill="#FBBC04"
      />
      <path
        d="M12 7.25v5l2.1 4.88c1.17-1.36 2.48-2.89 3.43-4.26A6.72 6.72 0 0 0 18.75 9c0-3.73-3.02-6.75-6.75-6.75Z"
        fill="#34A853"
      />
      <circle cx="12" cy="9" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}

function WazeGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <path
        d="M12.3 3.5c-4.4 0-7.8 3.2-7.8 7.3 0 1.9.7 3.6 1.8 4.8-.3.9-.9 1.6-1.7 2-.4.2-.2.8.2.8 1.5 0 2.7-.5 3.6-1.1 1.1.5 2.4.7 3.9.7 4.7 0 8.2-3.1 8.2-7.3s-3.5-7.2-8.2-7.2Z"
        fill="#33CCFF"
        stroke="#190D10"
        strokeWidth="1.4"
      />
      <circle cx="9.8" cy="9.7" r="1.1" fill="#190D10" />
      <circle cx="14.5" cy="9.7" r="1.1" fill="#190D10" />
      <path
        d="M9.6 12.6c.7.9 1.6 1.3 2.6 1.3s1.9-.4 2.6-1.3"
        stroke="#190D10"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="8.6" cy="18.7" r="1.6" fill="#190D10" />
      <circle cx="15.3" cy="18.7" r="1.6" fill="#190D10" />
    </svg>
  );
}

function AppleMapsGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#F4F6F8" stroke="#D5DBE1" strokeWidth="1" />
      <path d="M2.5 14.5h19v2a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-2Z" fill="#68C369" />
      <path d="M12.5 2.5h4a5 5 0 0 1 5 5v7h-9v-12Z" fill="#F7D560" />
      <path d="M2.5 7.5a5 5 0 0 1 5-5h5v12h-10v-7Z" fill="#70B5F9" />
      <path d="M2.5 11.5h19" stroke="#FFFFFF" strokeWidth="2.4" />
      <path d="M12.5 2.5v19" stroke="#FFFFFF" strokeWidth="2.4" />
      <circle cx="12.5" cy="11.5" r="3.6" fill="#2B7DE9" stroke="#FFFFFF" strokeWidth="1.4" />
      <path d="m12.5 9.4 1.3 3-1.3-.7-1.3.7 1.3-3Z" fill="#FFFFFF" />
    </svg>
  );
}

export function LocationLauncher({
  label,
  className,
  variant = "button",
}: LocationLauncherProps) {
  const lang = useLocale() as WeVinoLang;
  const biz = useWeVinoStore((s) => s.businessConfig);
  const ADDRESS_DISPLAY = biz.city || "Liedekerke";
  const ADDRESS_FULL = [biz.street, `${biz.postalCode || ""} ${biz.city || "Liedekerke"}`.trim(), biz.country || "Belgium"]
    .filter(Boolean)
    .join(", ");
  const ENCODED = encodeURIComponent(ADDRESS_FULL);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = {
    fr: {
      btn: label || "Itinéraire",
      title: `Cave ${biz.brandName || "WeVino"}`,
      copy: "Copier l'adresse",
      copied: "Copié",
    },
    nl: {
      btn: label || "Route",
      title: "Kelder WeVino",
      copy: "Adres kopiëren",
      copied: "Gekopieerd",
    },
    en: {
      btn: label || "Directions",
      title: "WeVino Cellar",
      copy: "Copy address",
      copied: "Copied",
    },
    de: {
      btn: label || "Anfahrt",
      title: "WeVino Weinkeller",
      copy: "Adresse kopieren",
      copied: "Kopiert",
    },
  }[lang];

  const apps = [
    {
      name: "Google Maps",
      href: `https://www.google.com/maps/search/?api=1&query=${ENCODED}`,
      glyph: <GoogleMapsGlyph />,
    },
    {
      name: "Waze",
      href: `https://waze.com/ul?q=${ENCODED}&navigate=yes`,
      glyph: <WazeGlyph />,
    },
    {
      name: "Apple Maps",
      href: `https://maps.apple.com/?q=${ENCODED}`,
      glyph: <AppleMapsGlyph />,
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS_FULL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <>
      {variant === "button" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "inline-flex items-center justify-center gap-2 h-11 sm:h-12 px-5 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white text-[13px] font-bold tracking-tight transition-all cursor-pointer shadow-xs",
            className
          )}
        >
          <Navigation className="w-4 h-4 text-[#E8CFA0]" />
          <span>{t.btn}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "inline-flex items-center gap-1.5 text-left underline underline-offset-4 decoration-[#5E1724]/30 hover:decoration-[#5E1724] transition-colors cursor-pointer",
            variant === "dark-link"
              ? "text-[#EFE8DC] hover:text-[#DFC078]"
              : "text-[#2D2225] hover:text-[#5E1724]",
            className
          )}
        >
          <span>{label || ADDRESS_DISPLAY}</span>
          <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
        </button>
      )}

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[180] flex items-end sm:items-center justify-center sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-[#19080C]/65"
            />

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 14, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: "transform, opacity" }}
              className="relative z-10 w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] border border-[#5E1724]/15 shadow-[0_24px_60px_rgba(20,6,9,0.45)] p-5 sm:p-6 text-[#190D10]"
            >
              <div className="w-10 h-1 rounded-full bg-[#5E1724]/20 mx-auto mb-4 sm:hidden" />

              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#5E1724] text-[#E8CFA0] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-xl font-bold text-[#190D10] leading-tight">
                      {t.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#5E1724] mt-0.5">
                      {ADDRESS_DISPLAY}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full bg-[#EFE6D8] hover:bg-[#E5D9C7] flex items-center justify-center text-[#190D10] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Clean 3-Tile Brand Logos Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {apps.map((app) => (
                  <a
                    key={app.name}
                    href={app.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex flex-col items-center justify-center gap-2 py-4 px-2 rounded-2xl bg-white border border-[#5E1724]/12 hover:border-[#5E1724]/45 hover:-translate-y-0.5 shadow-xs transition-all group"
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#FAF6F0] flex items-center justify-center">
                      {app.glyph}
                    </span>
                    <span className="text-[11.5px] font-bold text-[#190D10] group-hover:text-[#5E1724] text-center leading-tight">
                      {app.name}
                    </span>
                  </a>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="mt-3.5 w-full h-11 px-4 rounded-2xl bg-[#EFE6D8] hover:bg-[#E6DAC8] text-[#190D10] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#176B4A]" />
                    <span className="text-[#176B4A]">{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#5E1724]" />
                    <span>{t.copy}</span>
                  </>
                )}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
