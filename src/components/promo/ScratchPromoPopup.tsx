"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Copy, ArrowRight, Download, Mail, Sparkles } from "lucide-react";
import { useLocale } from "next-intl";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { getPopupSettings, PopupSettingsConfig } from "@/app/actions/admin-settings";
import Link from "next/link";

export function ScratchPromoPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [config, setConfig] = useState<PopupSettingsConfig>({
    enabled: true,
    coupon_code: "PRIMERA5",
    pdf_url: "/guides/ghid-uleiuri-primera.pdf",
    pdf_name: "Ghidul de Rețete Culinare (PDF)",
    delay_seconds: 7,
  });

  const locale = useLocale();
  const isEn = locale === "en";

  // 1. Zero-lag Preloading & Scheduled Appearance
  useEffect(() => {
    // Check local storage early
    const hasSeen = typeof window !== "undefined" && localStorage.getItem("primera_guide_popup_seen");
    if (hasSeen) return;

    // Pre-decode imagery into GPU texture memory ahead of time
    if (typeof window !== "undefined") {
      const preloadImage = (src: string) => {
        const img = new Image();
        img.src = src;
        if (img.decode) {
          img.decode().catch(() => {});
        }
      };
      preloadImage("/images/ui/popup_vertical.webp");
      preloadImage("/images/ui/popup_orizontal.webp");
    }

    let timer: NodeJS.Timeout;

    async function initPopup() {
      try {
        const settings = await getPopupSettings();
        if (settings) {
          setConfig(settings);
          if (!settings.enabled) return;
        }

        const delay = Math.max(2, settings?.delay_seconds || 7) * 1000;
        timer = setTimeout(() => {
          setIsOpen(true);
        }, delay);
      } catch (e) {
        timer = setTimeout(() => {
          setIsOpen(true);
        }, 7000);
      }
    }

    initPopup();
    return () => clearTimeout(timer);
  }, []);

  // 2. Body Scroll Lock & ESC key listener for smooth UX
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    try {
      localStorage.setItem("primera_guide_popup_seen", "true");
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMessage(
        isEn
          ? "Please enter a valid email address."
          : "Te rugăm să introduci o adresă de email validă."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await subscribeToNewsletter(
        undefined,
        cleanEmail,
        isEn ? "en" : "ro",
        "guide-discount-popup"
      );

      if (res.success) {
        setSubmitted(true);
        try {
          localStorage.setItem("primera_guide_popup_seen", "true");
        } catch {}

        if (res.couponCode) {
          setConfig((prev) => ({
            ...prev,
            coupon_code: res.couponCode || prev.coupon_code,
            pdf_url: res.pdfUrl || prev.pdf_url,
          }));
        }
      } else {
        setErrorMessage(
          res.error ||
            (isEn
              ? "Failed to subscribe. Please try again."
              : "Eroare la abonare. Te rugăm să încerci din nou.")
        );
      }
    } catch (err: any) {
      setErrorMessage(err.message || (isEn ? "Something went wrong." : "A apărut o eroare."));
    } finally {
      setLoading(false);
    }
  };

  const copyCoupon = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(config.coupon_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const downloadPdf = () => {
    if (config.pdf_url) {
      window.open(config.pdf_url, "_blank");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 md:p-8 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop with hardware-accelerated fade & subtle blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-[3px]"
            style={{ willChange: "opacity" }}
          />

          {/* Modal Container: Silky-smooth GPU transform */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ willChange: "transform, opacity", transform: "translateZ(0)" }}
            className="relative w-full max-w-[94vw] sm:max-w-md md:max-w-[860px] min-h-[460px] sm:min-h-[500px] max-h-[92dvh] rounded-[24px] sm:rounded-[32px] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85)] border border-[#C9A875]/35 z-10 flex flex-col justify-end md:justify-center my-auto bg-[#0A0E06]"
          >
            {/* ═══ RESPONSIVE BACKGROUND ARTWORK (Already pre-decoded) ═══ */}
            {/* Mobile background: vertical bottle artwork */}
            <img
              src="/images/ui/popup_vertical.webp"
              alt="Primera Top - Ulei de Măsline Extra Virgin"
              fetchPriority="high"
              className="block md:hidden absolute inset-0 w-full h-full object-cover object-top pointer-events-none select-none"
            />
            {/* Desktop / Tablet background: horizontal bottle artwork */}
            <img
              src="/images/ui/popup_orizontal.webp"
              alt="Primera Top - Ulei de Măsline Extra Virgin"
              fetchPriority="high"
              className="hidden md:block absolute inset-0 w-full h-full object-cover object-left pointer-events-none select-none"
            />

            {/* ═══ GRADIENT OVERLAYS FOR CRISP TEXT CONTRAST ═══ */}
            {/* Mobile: Smooth vertical blend from bottles to dark olive base */}
            <div className="block md:hidden absolute inset-0 bg-gradient-to-t from-[#090D05] via-[#090D05]/92 via-52% to-transparent pointer-events-none" />

            {/* Desktop: Seamless horizontal blend from bottles on left to deep olive on right */}
            <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-transparent via-black/35 via-38% to-[#090D05]/98 to-68% pointer-events-none" />

            {/* Subtle Gold Inner Rim for Luxury Polish */}
            <div className="absolute inset-0 ring-1 ring-inset ring-[#C9A875]/20 rounded-[24px] sm:rounded-[32px] pointer-events-none" />

            {/* Close Button - 44px Touch Target */}
            <button
              onClick={handleClose}
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 w-10 h-10 flex items-center justify-center rounded-full bg-black/60 hover:bg-black/90 text-white/80 hover:text-white border border-white/20 hover:border-[#C9A875]/60 transition-all duration-200 cursor-pointer shadow-lg active:scale-95"
              aria-label={isEn ? "Close popup" : "Închide fereastra"}
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            </button>

            {/* ═══ CONTENT AREA ═══ */}
            <div className="relative z-20 w-full md:w-[54%] md:ml-auto p-5 sm:p-7 md:p-11 overflow-y-auto max-h-[88dvh]">
              {!submitted ? (
                <div className="flex flex-col justify-end md:justify-center">
                  {/* Luxury Welcome Pill Badge */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A875]/15 border border-[#C9A875]/40 text-[#DEC396] text-[10px] sm:text-[11px] font-bold uppercase tracking-widest mb-3 w-fit">
                    <Sparkles className="w-3 h-3 text-[#DEC396]" />
                    <span>{isEn ? "Welcome Gift" : "Cadou de Bun Venit"}</span>
                  </div>

                  {/* Headline */}
                  <h3 className="text-2xl sm:text-3xl md:text-[32px] font-extrabold text-white leading-[1.15] tracking-tight mb-2 sm:mb-2.5">
                    {isEn ? (
                      <>
                        <span className="text-[#DEC396]">5% Off</span> Your First Order
                      </>
                    ) : (
                      <>
                        <span className="text-[#DEC396]">5% Reducere</span> la Prima Comandă
                      </>
                    )}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-4 sm:mb-5 font-normal">
                    {isEn
                      ? "Subscribe and receive your instant 5% voucher code plus our free Culinary Recipe Guide (PDF)."
                      : "Abonează-te și primești instant codul de 5% reducere, plus Ghidul de Rețete Gastronomice (PDF gratuit)."}
                  </p>

                  {/* Subscription Form */}
                  <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3" suppressHydrationWarning>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={isEn ? "Enter your email..." : "Introdu adresa ta de email..."}
                        suppressHydrationWarning
                        data-dashlane-ignore="true"
                        // text-base on mobile avoids Safari auto-zoom jank!
                        className="w-full h-12 sm:h-12.5 pl-10 pr-4 rounded-xl border border-white/20 bg-black/60 text-base sm:text-sm font-medium text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#C9A875] focus:ring-2 focus:ring-[#C9A875]/30 transition-all shadow-inner"
                      />
                    </div>

                    {errorMessage && (
                      <p className="text-xs text-rose-400 font-medium pl-1 animate-in fade-in duration-200">
                        {errorMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="group relative w-full h-12 sm:h-12.5 overflow-hidden bg-gradient-to-r from-[#4A5D23] via-[#5A712B] to-[#3B4A1C] hover:brightness-110 active:scale-[0.99] text-white border border-[#C9A875]/50 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-black/40 transition-all duration-200 disabled:opacity-50 cursor-pointer"
                    >
                      {/* Subtle golden shimmer animation across button */}
                      <span className="absolute inset-0 w-1/2 h-full bg-white/10 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-out" />

                      {loading ? (
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          <span>{isEn ? "Sending..." : "Se trimite..."}</span>
                        </div>
                      ) : (
                        <>
                          <span>{isEn ? "Claim 5% Discount" : "Vreau Reducerea de 5%"}</span>
                          <ArrowRight className="w-4 h-4 text-[#DEC396] group-hover:translate-x-0.5 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Microcopy */}
                  <p className="text-[11px] text-zinc-400 text-center mt-3 font-light flex items-center justify-center gap-1">
                    <span>🔒</span>
                    <span>{isEn ? "No spam. Unsubscribe at any time." : "Fără spam. Te poți dezabona oricând cu un click."}</span>
                  </p>
                </div>
              ) : (
                /* ═══ SUCCESS STATE ═══ */
                <div className="text-center py-2 sm:py-3 animate-in fade-in zoom-in-95 duration-300">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto bg-[#4A5D23] text-white rounded-full flex items-center justify-center mb-3 shadow-xl border border-[#C9A875]/50">
                    <Check className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5] text-[#DEC396]" />
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-1.5 tracking-tight">
                    {isEn ? "Welcome to Primera Top!" : "Bine ai venit în familia Primera!"}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 mb-4 max-w-sm mx-auto leading-relaxed">
                    {isEn
                      ? "Here is your 5% discount code for your first order:"
                      : "Folosește codul de mai jos la finalizarea comenzii pentru 5% reducere:"}
                  </p>

                  {/* Coupon Voucher Box with Gold Accents */}
                  <div className="relative bg-black/60 border border-dashed border-[#C9A875]/70 rounded-2xl p-4 sm:p-4.5 mb-4 shadow-xl">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#DEC396] mb-1">
                      {isEn ? "Your Voucher Code" : "Codul Tău Promoțional"}
                    </p>
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-2xl sm:text-3xl font-mono font-black tracking-widest text-white selection:bg-[#C9A875]/40">
                        {config.coupon_code}
                      </span>
                      <button
                        type="button"
                        onClick={copyCoupon}
                        className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer border border-white/20"
                        title={isEn ? "Copy to clipboard" : "Copiază în clipboard"}
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">{isEn ? "Copied!" : "Copiat!"}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#DEC396]" />
                            <span>{isEn ? "Copy" : "Copiază"}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    {config.pdf_url && (
                      <button
                        onClick={downloadPdf}
                        className="w-full h-11 sm:h-12 bg-[#C9A875] hover:bg-[#D4B788] active:scale-[0.99] text-[#12170C] rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                      >
                        <Download className="w-4 h-4 stroke-[2.5]" />
                        <span>{isEn ? "Download Free Recipe Guide (PDF)" : "Descarcă Ghidul de Rețete (PDF)"}</span>
                      </button>
                    )}

                    <Link
                      href={`/${locale}/shop`}
                      onClick={handleClose}
                      className="inline-flex w-full h-10.5 sm:h-11 bg-white/10 hover:bg-white/15 border border-white/20 text-white rounded-xl font-semibold text-xs uppercase tracking-wider items-center justify-center gap-2 transition-all"
                    >
                      <span>{isEn ? "Shop The Collection" : "Descoperă Colecția"}</span>
                      <ArrowRight className="w-4 h-4 text-[#DEC396]" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
