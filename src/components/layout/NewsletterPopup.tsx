"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/routing";
import { Check, Copy, FileText, Loader2, X } from "lucide-react";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import type { PopupSettingsConfig } from "@/app/actions/admin-settings";
import type { WeVinoLang } from "@/store/useWeVinoStore";

const POPUP_IMAGE_SRC = "/images/ui/christmas-popup.webp";

const STORAGE_KEY = "wevino_holiday_popup_state_v1";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SUBSCRIBED_TTL_MS = 90 * 24 * 60 * 60 * 1000;

const POPUP_COPY: Record<
  WeVinoLang,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    emailPlaceholder: string;
    submit: string;
    submitting: string;
    dismiss: string;
    invalidEmail: string;
    genericError: string;
    successTitle: string;
    successBody: string;
    couponLabel: string;
    copyLabel: string;
    copiedLabel: string;
    wineListLabel: string;
    closeLabel: string;
  }
> = {
  fr: {
    eyebrow: "WEVINO · AVANT-PREMIÈRES",
    title: "Nos offres & nouveautés, avant tout le monde.",
    subtitle:
      "Laissez votre e-mail pour être prévenu en premier de nos offres privées, nouveaux arrivages et cuvées rares.",
    emailPlaceholder: "votre@email.be",
    submit: "Être prévenu en premier",
    submitting: "Envoi...",
    dismiss: "Plus tard",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    genericError: "Une erreur est survenue. Veuillez réessayer.",
    successTitle: "C'est noté.",
    successBody:
      "Merci — vous recevrez nos prochaines offres et nouveautés en avant-première.",
    couponLabel: "Code de réduction",
    copyLabel: "Copier",
    copiedLabel: "Copié",
    wineListLabel: "Carte des vins (PDF)",
    closeLabel: "Fermer",
  },
  nl: {
    eyebrow: "WEVINO · VOORRANG",
    title: "Onze aanbiedingen & nieuwe wijnen eerst.",
    subtitle:
      "Laat uw e-mailadres achter en ontvang als eerste bericht bij exclusieve acties, nieuwe jaargangen en zeldzame cuvées.",
    emailPlaceholder: "uw@email.be",
    submit: "Houd mij op de hoogte",
    submitting: "Verzenden...",
    dismiss: "Later",
    invalidEmail: "Vul een geldig e-mailadres in.",
    genericError: "Er ging iets mis. Probeer het opnieuw.",
    successTitle: "U staat genoteerd.",
    successBody:
      "Bedankt — u ontvangt als eerste bericht bij nieuwe aanbiedingen en binnenkomsten.",
    couponLabel: "Welkomstcode",
    copyLabel: "Kopieer",
    copiedLabel: "Gekopieerd",
    wineListLabel: "Wijnkaart (PDF)",
    closeLabel: "Sluiten",
  },
  en: {
    eyebrow: "WEVINO · EARLY ACCESS",
    title: "First to hear about our offers & arrivals.",
    subtitle:
      "Leave your email for early notice on private cellar offers, new releases, and limited allocations.",
    emailPlaceholder: "you@domain.com",
    submit: "Notify me first",
    submitting: "Sending...",
    dismiss: "No thanks",
    invalidEmail: "Please enter a valid email address.",
    genericError: "Something went wrong. Please try again.",
    successTitle: "You're on the list.",
    successBody:
      "Thank you — you'll be the first to know about our upcoming offers and cellar arrivals.",
    couponLabel: "Welcome code",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    wineListLabel: "Wine List (PDF)",
    closeLabel: "Close",
  },
  de: {
    eyebrow: "WEVINO · VORABZUGANG",
    title: "Unsere Angebote & Neuheiten zuerst.",
    subtitle:
      "Hinterlassen Sie Ihre E-Mail-Adresse, um als Erster von privaten Angeboten, Neuzugängen und Raritäten zu erfahren.",
    emailPlaceholder: "ihre@email.de",
    submit: "Zuerst informiert werden",
    submitting: "Senden...",
    dismiss: "Später",
    invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    genericError: "Ein Fehler ist aufgetreten. Bitte erneut versuchen.",
    successTitle: "Sie stehen auf der Liste.",
    successBody:
      "Vielen Dank — Sie erfahren zuerst von unseren nächsten Angeboten und neuen Jahrgängen.",
    couponLabel: "Vorteilscode",
    copyLabel: "Kopieren",
    copiedLabel: "Kopiert",
    wineListLabel: "Weinkarte (PDF)",
    closeLabel: "Schließen",
  },
};

interface NewsletterPopupProps {
  config?: PopupSettingsConfig;
  cookieConsentEnabled?: boolean;
}

export function NewsletterPopup({
  config,
  cookieConsentEnabled = false,
}: NewsletterPopupProps) {
  const lang = useLocale() as WeVinoLang;
  const t = POPUP_COPY[lang] || POPUP_COPY.fr;
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [returnedCoupon, setReturnedCoupon] = useState("");
  const [returnedPdfUrl, setReturnedPdfUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const isEnabled = config?.enabled !== false;
  const delayMs = Math.max(1500, Math.min(30000, (config?.delay_seconds ?? 4) * 1000));
  const preloadedRef = useRef<Promise<void> | null>(null);

  const preloadPopupImage = () => {
    if (typeof window === "undefined") return Promise.resolve();
    if (!preloadedRef.current) {
      preloadedRef.current = new Promise<void>((resolve) => {
        const img = new window.Image();
        img.src = POPUP_IMAGE_SRC;
        const done = () => resolve();
        if (img.complete) {
          if (typeof img.decode === "function") {
            img.decode().then(done).catch(done);
          } else {
            done();
          }
          return;
        }
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().then(done).catch(done);
          } else {
            done();
          }
        };
        img.onerror = done;
      });
    }
    return Promise.race([
      preloadedRef.current,
      new Promise<void>((r) => window.setTimeout(r, 900)),
    ]);
  };

  useEffect(() => {
    if (!isEnabled) return;
    if (pathname && (pathname.startsWith("/admin") || pathname.includes("/checkout"))) return;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { status?: string; expiresAt?: number };
        if (parsed.expiresAt && parsed.expiresAt > Date.now()) {
          return;
        }
      }
    } catch {
      // Ignore malformed storage
    }

    // Start downloading & decoding WebP image immediately so zero pop-in occurs when modal opens
    void preloadPopupImage();

    let cancelled = false;
    let timer: number | undefined;
    const scheduleOpen = (ms: number) => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(async () => {
        await preloadPopupImage();
        if (!cancelled) setIsOpen(true);
      }, ms);
    };

    let waitingForConsent = false;
    try {
      if (cookieConsentEnabled && !window.localStorage.getItem("wevino_consent")) {
        waitingForConsent = true;
      }
    } catch {
      waitingForConsent = false;
    }

    const onConsentUpdated = () => {
      scheduleOpen(1200);
    };

    if (waitingForConsent) {
      window.addEventListener("consent_updated", onConsentUpdated, { once: true });
    } else {
      scheduleOpen(delayMs);
    }

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("consent_updated", onConsentUpdated);
    };
  }, [cookieConsentEnabled, delayMs, isEnabled, pathname]);

  useEffect(() => {
    const onOpenManual = async () => {
      await preloadPopupImage();
      setIsOpen(true);
    };
    window.addEventListener("wevino:open-newsletter-popup", onOpenManual);
    return () => window.removeEventListener("wevino:open-newsletter-popup", onOpenManual);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        try {
          const kind = status === "success" ? "subscribed" : "dismissed";
          const ttl = kind === "subscribed" ? SUBSCRIBED_TTL_MS : DISMISS_TTL_MS;
          window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ status: kind, expiresAt: Date.now() + ttl })
          );
        } catch {
          // Ignore storage failures
        }
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, status]);

  const persistState = (kind: "dismissed" | "subscribed") => {
    try {
      const ttl = kind === "subscribed" ? SUBSCRIBED_TTL_MS : DISMISS_TTL_MS;
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ status: kind, expiresAt: Date.now() + ttl })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleDismiss = () => {
    persistState(status === "success" ? "subscribed" : "dismissed");
    setIsOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = email.trim();
    if (!cleanedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanedEmail)) {
      setErrorMessage(t.invalidEmail);
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");
    try {
      const res = await subscribeToNewsletter(
        undefined,
        cleanedEmail,
        lang,
        "christmas-popup"
      );

      if (res.success) {
        setStatus("success");
        setReturnedCoupon(res.couponCode || config?.coupon_code || "");
        setReturnedPdfUrl(res.pdfUrl || config?.pdf_url || "");
        persistState("subscribed");
      } else {
        setStatus("error");
        setErrorMessage(res.error || t.genericError);
      }
    } catch {
      setStatus("error");
      setErrorMessage(t.genericError);
    }
  };

  const handleCopyCoupon = async () => {
    if (!returnedCoupon) return;
    try {
      await navigator.clipboard.writeText(returnedCoupon);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wevino-holiday-popup-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={handleDismiss}
            className="fixed inset-0 bg-[#140609]/68"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: "transform, opacity" }}
            className="relative z-10 w-full max-w-[390px] md:max-w-[740px] bg-[#FAF6F0] text-[#190D10] rounded-2xl shadow-[0_24px_60px_rgba(20,6,9,0.4)] border border-[#E6DDD0] overflow-hidden grid grid-cols-1 md:grid-cols-[330px_1fr]"
          >
            {/* Minimal Close Button */}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={t.closeLabel}
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-[#FAF6F0]/90 md:bg-transparent hover:bg-[#EFE6D8] text-[#190D10]/70 hover:text-[#190D10] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Preloaded & Decoded Holiday Bottles Photo */}
            <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[440px] bg-[#140609] overflow-hidden">
              <Image
                src={POPUP_IMAGE_SRC}
                alt="Champagne Lallier, Château Branaire-Ducru et Brunello Banfi"
                fill
                priority
                loading="eager"
                decoding="sync"
                sizes="(max-width: 768px) 390px, 330px"
                className="object-cover object-[50%_58%] md:object-center"
              />
            </div>

            {/* Clean Editorial Copy + Single Email Field */}
            <div className="p-6 sm:p-8 md:p-10 flex flex-col justify-center">
              {status === "success" ? (
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-full bg-[#5E1724] text-white flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>

                  <h2
                    id="wevino-holiday-popup-title"
                    className="font-editorial text-2xl font-bold text-[#190D10]"
                  >
                    {t.successTitle}
                  </h2>

                  <p className="text-sm text-[#4A3B3E] leading-relaxed">
                    {t.successBody}
                  </p>

                  {returnedCoupon && (
                    <div className="p-3 rounded-lg bg-white border border-[#E6DDD0] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#66585B] block">
                          {t.couponLabel}
                        </span>
                        <span className="font-mono text-sm font-bold text-[#5E1724]">
                          {returnedCoupon}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCoupon}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#FAF6F0] hover:bg-[#EFE6D8] border border-[#E6DDD0] text-xs font-medium text-[#190D10] cursor-pointer"
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copied ? t.copiedLabel : t.copyLabel}</span>
                      </button>
                    </div>
                  )}

                  {returnedPdfUrl && (
                    <a
                      href={returnedPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E1724] underline underline-offset-4"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{t.wineListLabel}</span>
                    </a>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-2 md:pr-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E1724]">
                      {t.eyebrow}
                    </p>
                    <h2
                      id="wevino-holiday-popup-title"
                      className="font-editorial text-[1.45rem] sm:text-[1.75rem] font-bold text-[#190D10] leading-[1.2]"
                    >
                      {t.title}
                    </h2>
                    <p className="text-[13px] sm:text-sm text-[#4A3B3E] leading-relaxed">
                      {t.subtitle}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-2.5">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status === "error") setStatus("idle");
                      }}
                      placeholder={t.emailPlaceholder}
                      autoComplete="email"
                      aria-label={t.emailPlaceholder}
                      className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#D8CEC0] focus:border-[#5E1724] focus:outline-none text-sm text-[#190D10] placeholder:text-[#8E7F82] transition-colors"
                    />

                    {status === "error" && errorMessage && (
                      <p className="text-xs font-medium text-[#B91C1C]">
                        {errorMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="w-full h-11 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {status === "submitting" && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      <span>{status === "submitting" ? t.submitting : t.submit}</span>
                    </button>
                  </form>

                  <div className="pt-1 flex justify-center">
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="text-xs font-medium text-[#3D3134] hover:text-[#5E1724] underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      {t.dismiss}
                    </button>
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
