"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Wine,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/lib/api";
import {
  WEVINO_WINES,
  wineToProduct,
  type WineEntry,
} from "@/lib/data/wines";
import { useWeVinoStore, buildWhatsAppUrl } from "@/store/useWeVinoStore";

type Step = "q1" | "q2" | "q3" | "result";
type Occasion = "dinner" | "aperitif" | "cellar" | "gift";
type StylePref = "rouge" | "blanc" | "bulles" | "all";
type BudgetPref = "under30" | "30to75" | "over75" | "all";

interface Answers {
  q1: Occasion | null;
  q2: StylePref | null;
  q3: BudgetPref | null;
}

function filterStockByAnswers(answers: Partial<Answers>): WineEntry[] {
  const inStock = WEVINO_WINES.filter((w) => w.stock > 0);

  return inStock.filter((w) => {
    // Step 1: Occasion
    if (answers.q1 === "aperitif") {
      if (w.color !== "blanc" && w.color !== "bulles" && w.color !== "liquoreux") {
        return false;
      }
    } else if (answers.q1 === "cellar") {
      const y = w.vintage === "NV" ? 2023 : w.vintage;
      if (y > 2019 && w.priceInclVat < 45) return false;
    } else if (answers.q1 === "gift") {
      if (!w.isRare && w.priceInclVat < 35) return false;
    }

    // Step 2: Color / Style
    if (answers.q2 && answers.q2 !== "all") {
      if (answers.q2 === "bulles") {
        if (w.color !== "bulles" && w.color !== "liquoreux") return false;
      } else if (w.color !== answers.q2) {
        return false;
      }
    }

    // Step 3: Budget (TVAC EUR)
    if (answers.q3 === "under30" && w.priceInclVat >= 30) return false;
    if (answers.q3 === "30to75" && (w.priceInclVat < 30 || w.priceInclVat > 75)) return false;
    if (answers.q3 === "over75" && w.priceInclVat <= 75) return false;

    return true;
  });
}

function rankRecommendations(wines: WineEntry[], answers: Answers): WineEntry[] {
  return [...wines].sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    if (answers.q1 === "cellar") {
      scoreA += a.vintage === "NV" ? 0 : 2025 - a.vintage;
      scoreB += b.vintage === "NV" ? 0 : 2025 - b.vintage;
    } else if (answers.q1 === "gift") {
      scoreA += (a.isRare ? 30 : 0) + a.priceInclVat * 0.4;
      scoreB += (b.isRare ? 30 : 0) + b.priceInclVat * 0.4;
    } else if (answers.q1 === "aperitif") {
      scoreA += a.color === "bulles" || a.region === "Loire" ? 15 : 5;
      scoreB += b.color === "bulles" || b.region === "Loire" ? 15 : 5;
    } else {
      // Dinner: balanced food-friendly icons
      scoreA += a.vintage !== "NV" && a.vintage <= 2020 ? 12 : 4;
      scoreB += b.vintage !== "NV" && b.vintage <= 2020 ? 12 : 4;
    }

    return scoreB - scoreA;
  });
}

export function WeVinoAssistant({ products: _products = [] }: { products?: Product[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [step, setStep] = useState<Step>("q1");
  const [answers, setAnswers] = useState<Answers>({ q1: null, q2: null, q3: null });

  const pathname = usePathname();
  const lang = useLocale() as "fr" | "nl" | "en" | "de";

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInFooter(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  const totalStockCount = useMemo(
    () => WEVINO_WINES.filter((w) => w.stock > 0).length,
    []
  );

  const currentMatches = useMemo(() => {
    const raw = filterStockByAnswers(answers);
    return rankRecommendations(raw, answers);
  }, [answers]);

  // Live counts per step option
  const q1Counts = useMemo(
    () => ({
      dinner: filterStockByAnswers({ q1: "dinner" }).length,
      aperitif: filterStockByAnswers({ q1: "aperitif" }).length,
      cellar: filterStockByAnswers({ q1: "cellar" }).length,
      gift: filterStockByAnswers({ q1: "gift" }).length,
    }),
    []
  );

  const q2Counts = useMemo(
    () => ({
      rouge: filterStockByAnswers({ q1: answers.q1, q2: "rouge" }).length,
      blanc: filterStockByAnswers({ q1: answers.q1, q2: "blanc" }).length,
      bulles: filterStockByAnswers({ q1: answers.q1, q2: "bulles" }).length,
      all: filterStockByAnswers({ q1: answers.q1, q2: "all" }).length,
    }),
    [answers.q1]
  );

  const q3Counts = useMemo(
    () => ({
      under30: filterStockByAnswers({ q1: answers.q1, q2: answers.q2, q3: "under30" }).length,
      "30to75": filterStockByAnswers({ q1: answers.q1, q2: answers.q2, q3: "30to75" }).length,
      over75: filterStockByAnswers({ q1: answers.q1, q2: answers.q2, q3: "over75" }).length,
      all: filterStockByAnswers({ q1: answers.q1, q2: answers.q2, q3: "all" }).length,
    }),
    [answers.q1, answers.q2]
  );

  if (
    pathname?.includes("checkout") ||
    pathname?.includes("/cart") ||
    pathname?.includes("/horeca") ||
    pathname?.includes("/contact") ||
    pathname === "/shop" ||
    pathname?.endsWith("/shop")
  )
    return null;

  const copy = {
    fr: {
      trigger: "Choisir un vin",
      brand: "Sommelier Digital",
      liveSub: `${currentMatches.length} / ${totalStockCount} cuvées en stock`,
      stepLabel: step === "q1" ? "Étape 1 sur 3" : step === "q2" ? "Étape 2 sur 3" : step === "q3" ? "Étape 3 sur 3" : "Sélection sur mesure",
      q1Title: "Pour quelle occasion ?",
      q2Title: "Quel profil de vin ?",
      q3Title: "Votre budget par bouteille ?",
      resultTitle: "Nos recommandations exactes",
      resultSub: `${currentMatches.length} cuvées correspondent dans notre cave.`,
      seeAll: `Voir les ${currentMatches.length} vins au catalogue`,
      seeFullCatalog: `Explorer toute la cave (${totalStockCount})`,
      retry: "Recommencer",
      back: "Retour",
      wa: "Affiner sur WhatsApp",
      add: "Ajouter",
      added: "Ajouté",
    },
    nl: {
      trigger: "Wijnhulp",
      brand: "Digitale Sommelier",
      liveSub: `${currentMatches.length} / ${totalStockCount} wijnen op stock`,
      stepLabel: step === "q1" ? "Stap 1 van 3" : step === "q2" ? "Stap 2 van 3" : step === "q3" ? "Stap 3 van 3" : "Persoonlijke selectie",
      q1Title: "Voor welke gelegenheid?",
      q2Title: "Welke wijnstijl verkiest u?",
      q3Title: "Uw budget per fles?",
      resultTitle: "Onze beste aanbevelingen",
      resultSub: `${currentMatches.length} wijnen op voorraad komen overeen.`,
      seeAll: `Bekijk alle ${currentMatches.length} resultaten`,
      seeFullCatalog: `Volledige wijnlijst (${totalStockCount})`,
      retry: "Opnieuw",
      back: "Terug",
      wa: "Advies via WhatsApp",
      add: "Bestel",
      added: "Toegevoegd",
    },
    en: {
      trigger: "Wine Finder",
      brand: "Digital Sommelier",
      liveSub: `${currentMatches.length} / ${totalStockCount} cuvées in stock`,
      stepLabel: step === "q1" ? "Step 1 of 3" : step === "q2" ? "Step 2 of 3" : step === "q3" ? "Step 3 of 3" : "Curated Match",
      q1Title: "What is the occasion?",
      q2Title: "Preferred wine style?",
      q3Title: "Budget per bottle?",
      resultTitle: "Tailored cellar matches",
      resultSub: `${currentMatches.length} cuvées in stock match your criteria.`,
      seeAll: `View all ${currentMatches.length} matching wines`,
      seeFullCatalog: `Browse full cellar (${totalStockCount})`,
      retry: "Start over",
      back: "Back",
      wa: "Ask on WhatsApp",
      add: "Add",
      added: "Added",
    },
    de: {
      trigger: "Weinberater",
      brand: "Digitaler Sommelier",
      liveSub: `${currentMatches.length} / ${totalStockCount} Weine vorrätig`,
      stepLabel:
        step === "q1"
          ? "Schritt 1 von 3"
          : step === "q2"
          ? "Schritt 2 von 3"
          : step === "q3"
          ? "Schritt 3 von 3"
          : "Passende Auswahl",
      q1Title: "Für welchen Anlass?",
      q2Title: "Welchen Weinstil bevorzugen Sie?",
      q3Title: "Ihr Budget pro Flasche?",
      resultTitle: "Unsere Empfehlungen",
      resultSub: `${currentMatches.length} vorrätige Cuvées passen zu Ihrer Wahl.`,
      seeAll: `Alle ${currentMatches.length} passenden Weine ansehen`,
      seeFullCatalog: `Gesamten Keller entdecken (${totalStockCount})`,
      retry: "Neu starten",
      back: "Zurück",
      wa: "Per WhatsApp fragen",
      add: "Hinzufügen",
      added: "Hinzugefügt",
    },
  }[lang];

  const q1Options: { val: Occasion; label: string; desc: string; count: number }[] = [
    {
      val: "dinner",
      label:
        lang === "nl"
          ? "Diner & Gastronomie"
          : lang === "en"
          ? "Dinner & Gastronomy"
          : lang === "de"
          ? "Dinner & Gastronomie"
          : "Dîner & Gastronomie",
      desc:
        lang === "nl"
          ? "Rijke smaken, vlees, kazen"
          : lang === "en"
          ? "Balanced food-pairing vintages"
          : lang === "de"
          ? "Ausgewogene Speisenbegleiter & reife Jahrgänge"
          : "Accords mets raffinés & vins à point",
      count: q1Counts.dinner,
    },
    {
      val: "aperitif",
      label:
        lang === "nl"
          ? "Aperitief, Vis & Zeevruchten"
          : lang === "en"
          ? "Aperitif & Seafood"
          : lang === "de"
          ? "Aperitif, Fisch & Meeresfrüchte"
          : "Apéritif & Poissons",
      desc: "Champagne, Chablis, Sancerre, Meursault",
      count: q1Counts.aperitif,
    },
    {
      val: "cellar",
      label:
        lang === "nl"
          ? "Kelder & Rijpe Jaargangen"
          : lang === "en"
          ? "Cellar & Mature Vintages"
          : lang === "de"
          ? "Keller & Reife Jahrgänge"
          : "Cave & Millésimes de Garde",
      desc: "Pomerol, Pauillac, Barolo, Nuits-Saint-Georges",
      count: q1Counts.cellar,
    },
    {
      val: "gift",
      label:
        lang === "nl"
          ? "Exclusief Cadeau"
          : lang === "en"
          ? "Prestige Gift"
          : lang === "de"
          ? "Exklusives Geschenk"
          : "Cadeau d'Exception",
      desc:
        lang === "nl"
          ? "Zeldzame flessen & Grands Crus"
          : lang === "en"
          ? "Collector bottles & rare lots"
          : lang === "de"
          ? "Sammlerflaschen & Grands Crus Classés"
          : "Flacons rares & Grands Crus Classés",
      count: q1Counts.gift,
    },
  ];

  const q2Options: { val: StylePref; label: string; desc: string; count: number }[] = [
    {
      val: "rouge",
      label:
        lang === "nl"
          ? "Rode Wijnen"
          : lang === "en"
          ? "Red Wines"
          : lang === "de"
          ? "Rotweine"
          : "Vins Rouges",
      desc:
        lang === "de"
          ? "Bordeaux, Burgund, Rhône, Italien, Priorat"
          : "Bordeaux, Bourgogne, Rhône, Italie, Priorat",
      count: q2Counts.rouge,
    },
    {
      val: "blanc",
      label:
        lang === "nl"
          ? "Witte Wijnen"
          : lang === "en"
          ? "White Wines"
          : lang === "de"
          ? "Weißweine"
          : "Vins Blancs",
      desc: "Meursault 1er Cru, Chablis, Sancerre, Loire",
      count: q2Counts.blanc,
    },
    {
      val: "bulles",
      label:
        lang === "nl"
          ? "Champagne & Zoete Wijnen"
          : lang === "en"
          ? "Champagne & Sweet Wines"
          : lang === "de"
          ? "Champagner & Edelsüß"
          : "Champagne & Liquoreux",
      desc: "De Castellane, Château La Tour Blanche",
      count: q2Counts.bulles,
    },
    {
      val: "all",
      label:
        lang === "nl"
          ? "Alle stijlen (Sommelier keuze)"
          : lang === "en"
          ? "All styles (Surprise me)"
          : lang === "de"
          ? "Alle Stile (Sommelier-Auswahl)"
          : "Toutes couleurs (Choix du Sommelier)",
      desc:
        lang === "nl"
          ? "Beste matches uit de hele kelder"
          : lang === "en"
          ? "Best matches across all colors"
          : lang === "de"
          ? "Beste Empfehlungen quer durch den gesamten Keller"
          : "Meilleures pépites tous styles confondus",
      count: q2Counts.all,
    },
  ];

  const q3Options: { val: BudgetPref; label: string; desc: string; count: number }[] = [
    {
      val: "under30",
      label: "< € 30",
      desc:
        lang === "nl"
          ? "Toegankelijke parels & dagelijkse topkwaliteit"
          : lang === "en"
          ? "Accessible gems ready to enjoy"
          : lang === "de"
          ? "Zugängliche Entdeckungen, sofort trinkreif"
          : "Pépites accessibles et prêtes à boire",
      count: q3Counts.under30,
    },
    {
      val: "30to75",
      label: "€ 30 – € 75",
      desc:
        lang === "nl"
          ? "Grands Terroirs & Premier Crus"
          : lang === "en"
          ? "Classified Estates & 1er Crus"
          : lang === "de"
          ? "Große Terroirs, 1er Crus & Klassifizierte Güter"
          : "Grands Terroirs, 1er Crus & Classés",
      count: q3Counts["30to75"],
    },
    {
      val: "over75",
      label: "€ 75+",
      desc:
        lang === "nl"
          ? "Top Grand Crus & zeldzame jaargangen"
          : lang === "en"
          ? "Iconic Grand Crus & collector vintages"
          : lang === "de"
          ? "Legendäre Grands Crus & Sammlerjahrgänge"
          : "Grands Crus mythiques & collections",
      count: q3Counts.over75,
    },
    {
      val: "all",
      label:
        lang === "nl"
          ? "Alle budgetten"
          : lang === "en"
          ? "Any budget"
          : lang === "de"
          ? "Alle Budgets"
          : "Tous budgets",
      desc:
        lang === "nl"
          ? "Toon de hoogst gerankte flessen"
          : lang === "en"
          ? "Show highest ranked cellar picks"
          : lang === "de"
          ? "Die am besten bewerteten Keller-Tipps anzeigen"
          : "Afficher les meilleures sélections",
      count: q3Counts.all,
    },
  ];

  const shopTargetUrl = (() => {
    const params = new URLSearchParams();
    if (answers.q2 === "rouge" || answers.q2 === "blanc" || answers.q2 === "bulles") {
      params.set("color", answers.q2);
    }
    if (answers.q1 === "gift") {
      params.set("rare", "1");
    }
    const qs = params.toString();
    return qs ? `/shop?${qs}` : "/shop";
  })();

  const waUrl = buildWhatsAppUrl(
    lang === "nl"
      ? "Dag, ik zoek advies uit de WeVino kelder."
      : lang === "en"
      ? "Hello, I would like wine advice from the WeVino cellar."
      : lang === "de"
      ? "Hallo, ich hätte gerne eine Weinberatung aus dem WeVino-Keller."
      : "Bonjour, j'aimerais un conseil sommelier sur la carte WeVino."
  );

  const resetFinder = () => {
    setAnswers({ q1: null, q2: null, q3: null });
    setStep("q1");
  };

  const progressPct =
    step === "q1" ? 33 : step === "q2" ? 66 : step === "q3" ? 90 : 100;

  return (
    <>
      {/* High-Contrast Horizontal Right-Bottom Wine Guide Button (appears after scrolling) */}
      <AnimatePresence>
        {!isOpen && hasScrolled && !inFooter && !pathname?.includes("/product/") && (
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            aria-label={copy.brand}
            className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 bg-[#5E1724] hover:bg-[#3D0E17] text-white py-2 pl-2 pr-4 rounded-full shadow-[0_12px_32px_-6px_rgba(75,18,29,0.55)] border border-[#E5C67D]/65 hover:-translate-y-0.5 transition-all cursor-pointer group"
          >
            <span className="w-8 h-8 rounded-full bg-[#E5C67D] flex items-center justify-center shrink-0">
              <Wine className="w-4 h-4 text-[#190D10]" />
            </span>
            <span className="text-[13px] sm:text-sm font-bold tracking-tight text-white whitespace-nowrap">
              {copy.trigger}
            </span>
            <ChevronRight className="w-4 h-4 text-[#E8CFA0] transition-transform group-hover:translate-x-0.5 shrink-0" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Right Slide-Over Digital Sommelier Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-[#19080C]/65 z-[130]"
            />

            <motion.aside
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: "transform, opacity" }}
              className="fixed bottom-0 inset-x-0 sm:inset-x-auto sm:bottom-6 sm:right-6 z-[140] w-full sm:w-[540px] max-h-[86vh] sm:max-h-[85vh] rounded-t-3xl sm:rounded-3xl flex flex-col bg-[#FAF6F0] shadow-[0_24px_60px_rgba(20,6,9,0.45)] border border-[#5E1724]/15 overflow-hidden"
            >
              {/* Header + Live Inventory Analyzer Bar */}
              <div className="bg-white border-b border-[#5E1724]/12 px-5 py-4 shrink-0">
                <div className="w-10 h-1 rounded-full bg-[#5E1724]/20 mx-auto mb-3 sm:hidden" />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#5E1724] flex items-center justify-center shrink-0">
                      <Wine className="w-5 h-5 text-[#E8CFA0]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-editorial text-xl font-bold text-[#190D10] leading-none truncate">
                        {copy.brand}
                      </p>
                      <p className="text-[11px] font-mono font-bold text-[#5E1724] mt-1">
                        {copy.liveSub}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    aria-label="Close"
                    className="w-9 h-9 rounded-full bg-[#EFE6D8] hover:bg-[#E4D8C5] flex items-center justify-center text-[#190D10] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="mt-3.5 flex items-center justify-between gap-3">
                  <span className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-[#785719]">
                    {copy.stepLabel}
                  </span>
                  {step !== "q1" && (
                    <button
                      onClick={() =>
                        setStep(step === "q2" ? "q1" : step === "q3" ? "q2" : "q3")
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#5E1724] hover:underline cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>{copy.back}</span>
                    </button>
                  )}
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#EFE6D8] overflow-hidden">
                  <motion.div
                    className="h-full bg-[#5E1724]"
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.25 }}
                  />
                </div>
              </div>

              {/* Step Content */}
              <div className="flex-1 overflow-y-auto p-5">
                <AnimatePresence mode="wait">
                  {step === "q1" && (
                    <motion.div
                      key="q1"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-3"
                    >
                      <h3 className="font-editorial text-2xl font-bold text-[#190D10] mb-3">
                        {copy.q1Title}
                      </h3>
                      {q1Options.map((opt) => (
                        <button
                          key={opt.val}
                          onClick={() => {
                            setAnswers({ q1: opt.val, q2: null, q3: null });
                            setStep("q2");
                          }}
                          className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#5E1724]/15 hover:border-[#5E1724] text-left transition-all cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#190D10] group-hover:text-[#5E1724] transition-colors">
                              {opt.label}
                            </p>
                            <p className="text-xs text-[#4A3D40] mt-0.5">{opt.desc}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[11px] font-bold text-[#5E1724] bg-[#5E1724]/8 px-2 py-0.5 rounded-full">
                              {opt.count}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#5E1724]" />
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {step === "q2" && (
                    <motion.div
                      key="q2"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-3"
                    >
                      <h3 className="font-editorial text-2xl font-bold text-[#190D10] mb-3">
                        {copy.q2Title}
                      </h3>
                      {q2Options.map((opt) => (
                        <button
                          key={opt.val}
                          disabled={opt.count === 0}
                          onClick={() => {
                            setAnswers((a) => ({ ...a, q2: opt.val, q3: null }));
                            setStep("q3");
                          }}
                          className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#5E1724]/15 hover:border-[#5E1724] disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#190D10] group-hover:text-[#5E1724] transition-colors">
                              {opt.label}
                            </p>
                            <p className="text-xs text-[#4A3D40] mt-0.5">{opt.desc}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[11px] font-bold text-[#5E1724] bg-[#5E1724]/8 px-2 py-0.5 rounded-full">
                              {opt.count}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#5E1724]" />
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {step === "q3" && (
                    <motion.div
                      key="q3"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-3"
                    >
                      <h3 className="font-editorial text-2xl font-bold text-[#190D10] mb-3">
                        {copy.q3Title}
                      </h3>
                      {q3Options.map((opt) => (
                        <button
                          key={opt.val}
                          disabled={opt.count === 0}
                          onClick={() => {
                            setAnswers((a) => ({ ...a, q3: opt.val }));
                            setStep("result");
                          }}
                          className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#5E1724]/15 hover:border-[#5E1724] disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <p className="font-mono font-bold text-sm text-[#5E1724]">
                              {opt.label}
                            </p>
                            <p className="text-xs text-[#4A3D40] mt-0.5">{opt.desc}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[11px] font-bold text-[#5E1724] bg-[#5E1724]/8 px-2 py-0.5 rounded-full">
                              {opt.count}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#5E1724]" />
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {step === "result" && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-editorial text-2xl font-bold text-[#190D10] leading-tight">
                            {copy.resultTitle}
                          </h3>
                          <p className="text-xs text-[#4A3D40] mt-0.5">{copy.resultSub}</p>
                        </div>
                        <button
                          onClick={resetFinder}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#5E1724] hover:underline cursor-pointer shrink-0 pt-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{copy.retry}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                        {currentMatches.slice(0, 4).map((wine) => (
                          <ProductCard key={wine.id} product={wineToProduct(wine)} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sticky Footer with Direct "See All Matching" & WhatsApp CTAs */}
              <div className="bg-white border-t border-[#5E1724]/12 p-4 space-y-2.5 shrink-0">
                <Link
                  href={shopTargetUrl as any}
                  onClick={() => setIsOpen(false)}
                  className="w-full h-12 px-5 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <span>
                    {step === "result" ? copy.seeAll : copy.seeFullCatalog}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#E8CFA0]" />
                </Link>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-10 px-4 rounded-xl border border-[#0B6B5F]/35 bg-[#0B6B5F]/10 hover:bg-[#0B6B5F] text-[#0B6B5F] hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{copy.wa}</span>
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
