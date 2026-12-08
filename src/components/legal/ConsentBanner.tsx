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
        <div className="fixed bottom-3 inset-x-3 sm:left-5 sm:right-auto sm:bottom-5 sm:w-[400px] z-[90] pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="pointer-events-auto relative w-full bg-[#FAF6F0]/98 text-[#190D10] rounded-2xl shadow-[0_18px_48px_rgba(20,6,9,0.24)] border border-[#5E1724]/15 overflow-hidden"
          >
            <div className="p-4 sm:p-5">
              <button
                type="button"
                onClick={handleDeclineAll}
                aria-label={copy.closeLabel}
                className="absolute top-3.5 right-3.5 p-1.5 rounded-full text-[#5E1724]/55 hover:text-[#5E1724] hover:bg-[#5E1724]/5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-2 pr-6">
                <div className="w-6 h-6 rounded-full border border-[#5E1724]/20 bg-[#5E1724]/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5E1724]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[#5E1724]">
                  {copy.badge}
                </span>
              </div>

              {!showDetails ? (
                <>
                  <div className="mb-3.5">
                    <h3 className="font-editorial text-[#190D10] font-bold text-lg sm:text-xl leading-snug mb-1">
                      {copy.title}
                    </h3>
                    <p className="text-[#3D3134] text-xs leading-relaxed font-medium">
                      {copy.body}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAcceptAll}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-[#5E1724] hover:bg-[#4B121D] text-[#FAF6F0] font-extrabold uppercase tracking-wider text-[11px] py-2.5 px-3 rounded-xl transition-all active:scale-[0.98] cursor-pointer shadow-sm"
                      >
                        {copy.acceptAll} <ArrowUpRight className="w-3.5 h-3.5 text-[#E5C67D]" />
                      </button>

                      <button
                        type="button"
                        onClick={handleDeclineAll}
                        className="flex-1 bg-white hover:bg-[#F4EDE2] text-[#190D10] font-bold uppercase tracking-wider text-[11px] py-2.5 px-3 rounded-xl border border-[#5E1724]/15 transition-all cursor-pointer"
                      >
                        {copy.decline}
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => setShowDetails(true)}
                        className="text-[#5E1724]/80 hover:text-[#5E1724] font-bold uppercase tracking-[0.12em] text-[10px] flex items-center gap-1.5 py-1 cursor-pointer transition-colors"
                      >
                        <Settings className="w-3 h-3" /> {copy.customize}
                      </button>

                      <Link
                        href="/politica-cookie"
                        className="group flex items-center gap-1.5 text-[#5E1724]/75 hover:text-[#5E1724] text-[10px] font-bold uppercase tracking-[0.12em] transition-all py-1"
                      >
                        <span>{copy.policyLink}</span>
                        <MoveRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="space-y-3"
                >
                  <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-0.5">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#F4EDE2] border border-[#5E1724]/10">
                      <div className="pr-2">
                        <p className="text-[#190D10] text-[11px] font-black uppercase tracking-wider">
                          {copy.essentialTitle}
                        </p>
                        <p className="text-[#3D3134] text-[11px] leading-snug mt-0.5">
                          {copy.essentialDesc}
                        </p>
                      </div>
                      <div className="w-9 h-5 bg-[#5E1724]/30 rounded-full flex items-center px-1 shrink-0">
                        <div className="w-3 h-3 bg-[#5E1724] rounded-full translate-x-4" />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTempSettings((s) => ({ ...s, analytics: !s.analytics }))}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                        tempSettings.analytics
                          ? "bg-[#5E1724]/8 border-[#5E1724]/30"
                          : "bg-white border-[#5E1724]/12 hover:border-[#5E1724]/25"
                      }`}
                    >
                      <div className="text-left pr-2">
                        <p
                          className={`text-[11px] font-black uppercase tracking-wider ${
                            tempSettings.analytics ? "text-[#5E1724]" : "text-[#190D10]"
                          }`}
                        >
                          {copy.analyticsTitle}
                        </p>
                        <p className="text-[#3D3134] text-[11px] leading-snug mt-0.5">
                          {copy.analyticsDesc}
                        </p>
                      </div>
                      <div
                        className={`w-9 h-5 rounded-full flex items-center px-1 transition-colors shrink-0 ${
                          tempSettings.analytics ? "bg-[#5E1724]" : "bg-[#190D10]/20"
                        }`}
                      >
                        <motion.div
                          animate={{ x: tempSettings.analytics ? 16 : 0 }}
                          className="w-3 h-3 bg-white rounded-full shadow-sm"
                        />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTempSettings((s) => ({ ...s, marketing: !s.marketing }))}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                        tempSettings.marketing
                          ? "bg-[#5E1724]/8 border-[#5E1724]/30"
                          : "bg-white border-[#5E1724]/12 hover:border-[#5E1724]/25"
                      }`}
                    >
                      <div className="text-left pr-2">
                        <p
                          className={`text-[11px] font-black uppercase tracking-wider ${
                            tempSettings.marketing ? "text-[#5E1724]" : "text-[#190D10]"
                          }`}
                        >
                          {copy.marketingTitle}
                        </p>
                        <p className="text-[#3D3134] text-[11px] leading-snug mt-0.5">
                          {copy.marketingDesc}
                        </p>
                      </div>
                      <div
                        className={`w-9 h-5 rounded-full flex items-center px-1 transition-colors shrink-0 ${
                          tempSettings.marketing ? "bg-[#5E1724]" : "bg-[#190D10]/20"
                        }`}
                      >
                        <motion.div
                          animate={{ x: tempSettings.marketing ? 16 : 0 }}
                          className="w-3 h-3 bg-white rounded-full shadow-sm"
                        />
                      </div>
                    </button>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSaveCustom}
                      className="flex-1 bg-[#5E1724] hover:bg-[#4B121D] text-[#FAF6F0] font-black uppercase tracking-wider text-[11px] py-2.5 rounded-xl transition-all active:scale-[0.98] flex justify-center items-center gap-1.5 cursor-pointer"
                    >
                      {copy.save} <Check className="w-3.5 h-3.5 text-[#E5C67D]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDetails(false)}
                      className="px-4 bg-white hover:bg-[#F4EDE2] text-[#190D10] font-bold uppercase tracking-wider text-[11px] py-2.5 rounded-xl transition-all border border-[#5E1724]/15 cursor-pointer"
                    >
                      {copy.back}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
