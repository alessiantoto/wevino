"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { ShieldCheck, Settings, MoveRight, X, ArrowUpRight, Check } from "lucide-react";
import { useConsent, ConsentSettings } from "@/hooks/useConsent";
import type { WeVinoLang } from "@/store/useWeVinoStore";

export function ConsentBanner() {
  const lang = useLocale() as WeVinoLang;
  const { consent, isLoaded, updateConsent, acceptAll, declineAll } = useConsent();
  const [showDetails, setShowDetails] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const [tempSettings, setTempSettings] = useState<ConsentSettings>({
    essential: true,
    analytics: false,
    marketing: false,
  });

  const copy = {
    fr: {
      badge: "Confidentialité WeVino",
      title: "Vos préférences de cave",
      body: "Nous utilisons des cookies essentiels pour mémoriser votre langue (FR/NL/EN/DE), votre affichage HTVA/TVAC, votre vérification +18 ans et votre sélection de vins sur wevino.be.",
      acceptAll: "Tout accepter",
      decline: "Refuser",
      customize: "Personnaliser",
      essentialTitle: "Cookies essentiels",
      essentialDesc: "Indispensables au panier, à la langue, au mode HTVA/TVAC et à la vérification +18 ans.",
      analyticsTitle: "Mesure d'audience",
      analyticsDesc: "Nous aide à améliorer le catalogue et la navigation sur wevino.be.",
      marketingTitle: "Préférences marketing",
      marketingDesc: "Personnalisation des allocations et communications WeVino.",
      save: "Enregistrer",
      back: "Retour",
      policyLink: "Politique Cookies",
      closeLabel: "Fermer le bandeau cookies",
    },
    nl: {
      badge: "WeVino Privacy",
      title: "Uw cookievoorkeuren",
      body: "Wij gebruiken essentiële cookies om uw taal (NL/FR/EN/DE), btw-weergave (incl./excl. 21% btw), +18-leeftijdscontrole en wijnselectie op wevino.be te onthouden.",
      acceptAll: "Alles accepteren",
      decline: "Weigeren",
      customize: "Aanpassen",
      essentialTitle: "Essentiële cookies",
      essentialDesc: "Noodzakelijk voor winkelmand, taal, btw-modus en +18-verificatie.",
      analyticsTitle: "Statistieken",
      analyticsDesc: "Helpt ons het wijnassortiment en de website te verbeteren.",
      marketingTitle: "Marketingvoorkeuren",
      marketingDesc: "Voor relevante wijnallocaties en meldingen van WeVino.",
      save: "Opslaan",
      back: "Terug",
      policyLink: "Cookiebeleid",
      closeLabel: "Cookiebanner sluiten",
    },
    en: {
      badge: "WeVino Privacy",
      title: "Your Cookie Preferences",
      body: "We use essential cookies to remember your language (FR/NL/EN/DE), VAT display mode (Incl./Excl. 21% VAT), +18 age verification, and wine selection on wevino.be.",
      acceptAll: "Accept All",
      decline: "Decline",
      customize: "Customize",
      essentialTitle: "Essential Cookies",
      essentialDesc: "Required for shopping bag, language, VAT toggle, and +18 verification.",
      analyticsTitle: "Analytics",
      analyticsDesc: "Helps us improve the wine catalog and browsing experience.",
      marketingTitle: "Marketing",
      marketingDesc: "Used for tailored WeVino cellar allocations and updates.",
      save: "Save Preferences",
      back: "Back",
      policyLink: "Cookie Policy",
      closeLabel: "Close cookie banner",
    },
    de: {
      badge: "WeVino Datenschutz",
      title: "Ihre Cookie-Einstellungen",
      body: "Wir verwenden notwendige Cookies, um Ihre Sprache (FR/NL/EN/DE), MwSt.-Anzeige (Inkl./Exkl. 21% MwSt.), +18-Altersprüfung und Weinauswahl auf wevino.be zu speichern.",
      acceptAll: "Alle akzeptieren",
      decline: "Ablehnen",
      customize: "Anpassen",
      essentialTitle: "Notwendige Cookies",
      essentialDesc: "Erforderlich für Warenkorb, Sprache, MwSt.-Schalter und +18-Prüfung.",
      analyticsTitle: "Analyse",
      analyticsDesc: "Hilft uns, den Weinkatalog und das Nutzungserlebnis zu verbessern.",
      marketingTitle: "Marketing",
      marketingDesc: "Für passende WeVino-Allokationen und Neuheiten.",
      save: "Einstellungen speichern",
      back: "Zurück",
      policyLink: "Cookie-Richtlinie",
      closeLabel: "Cookie-Banner schließen",
    },
  }[lang];

  useEffect(() => {
    if (isLoaded && !consent) {
      const timer = setTimeout(() => setIsVisible(true), 500);
      return () => clearTimeout(timer);
    }
  }, [isLoaded, consent]);

  useEffect(() => {
    const handleUpdate = () => {
      setIsVisible(false);
    };
    window.addEventListener("consent_updated", handleUpdate);
    return () => window.removeEventListener("consent_updated", handleUpdate);
  }, []);

  if (!isVisible) return null;

  const handleSaveCustom = () => {
    updateConsent(tempSettings);
    setIsVisible(false);
  };

  const handleAcceptAll = () => {
    acceptAll();
    setIsVisible(false);
  };

  const handleDeclineAll = () => {
    declineAll();
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-[#140609]/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-md bg-[#FAF6F0] text-[#190D10] rounded-[2rem] shadow-2xl overflow-hidden border border-[#5E1724]/15 z-10"
          >
            <div className="p-7 sm:p-9">
              <button
                type="button"
                onClick={handleDeclineAll}
                aria-label={copy.closeLabel}
                className="absolute top-5 right-5 p-2 text-[#5E1724]/60 hover:text-[#5E1724] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex justify-center items-center gap-2.5 mb-5">
                <div className="w-8 h-8 rounded-full border border-[#5E1724]/20 bg-[#5E1724]/10 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-[#5E1724]" />
                </div>
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#5E1724]">
                  {copy.badge}
                </span>
              </div>

              {!showDetails ? (
                <>
                  <div className="text-center mb-7">
                    <h3 className="font-editorial text-[#190D10] font-bold text-2xl sm:text-3xl leading-tight mb-3">
                      {copy.title}
                    </h3>
                    <p className="text-[#3D3134] text-sm leading-relaxed font-medium">
                      {copy.body}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={handleAcceptAll}
                      className="w-full flex items-center justify-center gap-2 bg-[#5E1724] hover:bg-[#4B121D] text-[#FAF6F0] font-extrabold uppercase tracking-wider text-xs py-4 rounded-2xl transition-all active:scale-[0.98] cursor-pointer shadow-md"
                    >
                      {copy.acceptAll} <ArrowUpRight className="w-4 h-4 text-[#E5C67D]" />
                    </button>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleDeclineAll}
                        className="flex-1 bg-white hover:bg-[#F4EDE2] text-[#190D10] font-bold uppercase tracking-wider text-[11px] py-3.5 rounded-2xl border border-[#5E1724]/15 transition-all cursor-pointer"
                      >
                        {copy.decline}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowDetails(true)}
                        className="flex-1 bg-white hover:bg-[#F4EDE2] text-[#190D10] font-bold uppercase tracking-wider text-[11px] py-3.5 rounded-2xl border border-[#5E1724]/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#5E1724]" /> {copy.customize}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F4EDE2] border border-[#5E1724]/10">
                      <div className="pr-3">
                        <p className="text-[#190D10] text-xs font-black uppercase tracking-wider">
                          {copy.essentialTitle}
                        </p>
                        <p className="text-[#3D3134] text-xs leading-snug mt-1">
                          {copy.essentialDesc}
                        </p>
                      </div>
                      <div className="w-10 h-5 bg-[#5E1724]/30 rounded-full flex items-center px-1 shrink-0">
                        <div className="w-3 h-3 bg-[#5E1724] rounded-full translate-x-5" />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTempSettings((s) => ({ ...s, analytics: !s.analytics }))}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                        tempSettings.analytics
                          ? "bg-[#5E1724]/8 border-[#5E1724]/30"
                          : "bg-white border-[#5E1724]/12 hover:border-[#5E1724]/25"
                      }`}
                    >
                      <div className="text-left pr-3">
                        <p
                          className={`text-xs font-black uppercase tracking-wider ${
                            tempSettings.analytics ? "text-[#5E1724]" : "text-[#190D10]"
                          }`}
                        >
                          {copy.analyticsTitle}
                        </p>
                        <p className="text-[#3D3134] text-xs leading-snug mt-1">
                          {copy.analyticsDesc}
                        </p>
                      </div>
                      <div
                        className={`w-10 h-5 rounded-full flex items-center px-1 transition-colors shrink-0 ${
                          tempSettings.analytics ? "bg-[#5E1724]" : "bg-[#190D10]/20"
                        }`}
                      >
                        <motion.div
                          animate={{ x: tempSettings.analytics ? 20 : 0 }}
                          className="w-3 h-3 bg-white rounded-full shadow-sm"
                        />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTempSettings((s) => ({ ...s, marketing: !s.marketing }))}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                        tempSettings.marketing
                          ? "bg-[#5E1724]/8 border-[#5E1724]/30"
                          : "bg-white border-[#5E1724]/12 hover:border-[#5E1724]/25"
                      }`}
                    >
                      <div className="text-left pr-3">
                        <p
                          className={`text-xs font-black uppercase tracking-wider ${
                            tempSettings.marketing ? "text-[#5E1724]" : "text-[#190D10]"
                          }`}
                        >
                          {copy.marketingTitle}
                        </p>
                        <p className="text-[#3D3134] text-xs leading-snug mt-1">
                          {copy.marketingDesc}
                        </p>
                      </div>
                      <div
                        className={`w-10 h-5 rounded-full flex items-center px-1 transition-colors shrink-0 ${
                          tempSettings.marketing ? "bg-[#5E1724]" : "bg-[#190D10]/20"
                        }`}
                      >
                        <motion.div
                          animate={{ x: tempSettings.marketing ? 20 : 0 }}
                          className="w-3 h-3 bg-white rounded-full shadow-sm"
                        />
                      </div>
                    </button>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleSaveCustom}
                      className="flex-1 bg-[#5E1724] hover:bg-[#4B121D] text-[#FAF6F0] font-black uppercase tracking-wider text-[11px] py-3.5 rounded-2xl transition-all active:scale-[0.98] flex justify-center items-center gap-2 cursor-pointer"
                    >
                      {copy.save} <Check className="w-4 h-4 text-[#E5C67D]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDetails(false)}
                      className="px-5 bg-white hover:bg-[#F4EDE2] text-[#190D10] font-bold uppercase tracking-wider text-[11px] py-3.5 rounded-2xl transition-all border border-[#5E1724]/15 cursor-pointer"
                    >
                      {copy.back}
                    </button>
                  </div>
                </motion.div>
              )}

              <div className="mt-6 flex justify-center">
                <Link
                  href="/politica-cookie"
                  className="group flex items-center gap-2 text-[#5E1724]/75 hover:text-[#5E1724] text-[10px] font-black uppercase tracking-[0.15em] transition-all"
                >
                  <span>{copy.policyLink}</span>
                  <MoveRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
