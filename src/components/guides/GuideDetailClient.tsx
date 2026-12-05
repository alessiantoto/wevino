"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  MessageCircle,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { ProductCard } from "@/components/product/ProductCard";
import { wineToProduct, type WineEntry } from "@/lib/data/wines";
import type {
  GuideLocale,
  GuideSection,
  GuideSlug,
  LocalizedGuideText,
} from "@/lib/data/guides";
import type { GuideCardData } from "@/components/guides/GuidesIndexClient";
import {
  buildWhatsAppUrl,
  useWeVinoStore,
  type WeVinoLang,
} from "@/store/useWeVinoStore";

export interface GuideDetailData {
  slug: GuideSlug;
  category: LocalizedGuideText;
  readingMinutes: number;
  updatedAt: string;
  title: LocalizedGuideText;
  subtitle: LocalizedGuideText;
  intro: LocalizedGuideText;
  sections: GuideSection[];
  checklistTitle: LocalizedGuideText;
  checklist: LocalizedGuideText[];
  shopHref: string;
}

interface GuideDetailClientProps {
  initialLocale: GuideLocale;
  guide: GuideDetailData;
  wines: WineEntry[];
  totalBottles: number;
  siblingGuides: GuideCardData[];
}

const emptySubscribe = () => () => {};

export function GuideDetailClient({
  initialLocale,
  guide,
  wines,
  totalBottles,
  siblingGuides,
}: GuideDetailClientProps) {
  const storeLang = useWeVinoStore((s) => s.lang);
  const setLang = useWeVinoStore((s) => s.setLang);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (
      initialLocale === "nl" ||
      initialLocale === "en" ||
      initialLocale === "de"
    ) {
      setLang(initialLocale as WeVinoLang);
    }
  }, [initialLocale, setLang]);

  const lang: GuideLocale = mounted ? (storeLang as GuideLocale) : initialLocale;

  const copy =
    lang === "de"
      ? {
          guidesBreadcrumb: "Weinratgeber",
          minRead: "Min. Lesezeit",
          cuveesUnit: wines.length === 1 ? "Cuvée" : "Cuvées",
          bottlesUnit:
            totalBottles === 1
              ? "Flasche auf Lager (Liedekerke)"
              : "Flaschen auf Lager (Liedekerke)",
          bottlesSectionEyebrow: "LIVE AUS UNSEREM WEINKELLER",
          bottlesSectionTitle: "Passende Flaschen sofort verfügbar",
          viewAllShop: "Im gefilterten Katalog öffnen",
          sommelierTitle: "Persönliche Sommelier-Beratung gewünscht?",
          sommelierBody:
            "Kontaktieren Sie Jurgen De Weghe in Liedekerke für Empfehlungen, Speisebegleitung oder B2B-/Gastronomie-Anfragen.",
          whatsappCta: "WhatsApp-Beratung",
          whatsappMsg: `Guten Tag Jurgen, ich lese gerade Ihren Ratgeber "${guide.title.de}" auf WeVino und wünsche eine Empfehlung.`,
          siblingEyebrow: "WEITERE RATGEBER",
          siblingTitle: "Unsere weiteren Wein- & Kellerguides entdecken",
          allGuides: "Alle 8 Ratgeber",
          readLabel: "Lesen",
        }
      : lang === "nl"
      ? {
          guidesBreadcrumb: "Wijngidsen",
          minRead: "min leestijd",
          cuveesUnit: wines.length === 1 ? "cuvée" : "cuvées",
          bottlesUnit:
            totalBottles === 1
              ? "fles op voorraad (Liedekerke)"
              : "flessen op voorraad (Liedekerke)",
          bottlesSectionEyebrow: "LIVE UIT ONZE WIJNKELDER",
          bottlesSectionTitle: "Bijpassende flessen op voorraad",
          viewAllShop: "Open in filtercatalogus",
          sommelierTitle: "Persoonlijk sommelieradvies nodig?",
          sommelierBody:
            "Contacteer Jurgen De Weghe in Liedekerke voor gericht wijnadvies, menucombinaties of B2B-/Horeca-offertes.",
          whatsappCta: "Vraag via WhatsApp",
          whatsappMsg: `Dag Jurgen, ik lees uw wijngids "${guide.title.nl}" op WeVino en wil graag advies.`,
          siblingEyebrow: "VERDER LEZEN",
          siblingTitle: "Ontdek onze andere wijn- & keldergidsen",
          allGuides: "Alle 8 gidsen",
          readLabel: "Lezen",
        }
      : lang === "en"
      ? {
          guidesBreadcrumb: "Wine Guides",
          minRead: "min read",
          cuveesUnit: wines.length === 1 ? "cuvée" : "cuvées",
          bottlesUnit:
            totalBottles === 1
              ? "bottle in stock (Liedekerke)"
              : "bottles in stock (Liedekerke)",
          bottlesSectionEyebrow: "LIVE FROM OUR CELLAR",
          bottlesSectionTitle: "Matching bottles currently in stock",
          viewAllShop: "Open in filtered catalog",
          sommelierTitle: "Looking for tailored cellar advice?",
          sommelierBody:
            "Reach out to Jurgen De Weghe in Liedekerke for bottle recommendations, food pairings or Horeca inquiries.",
          whatsappCta: "Ask via WhatsApp",
          whatsappMsg: `Hello Jurgen, I am reading your WeVino guide "${guide.title.en}" and would appreciate a recommendation.`,
          siblingEyebrow: "KEEP EXPLORING",
          siblingTitle: "Explore our other wine & cellar guides",
          allGuides: "All 8 guides",
          readLabel: "Read",
        }
      : {
          guidesBreadcrumb: "Guides",
          minRead: "min de lecture",
          cuveesUnit: wines.length === 1 ? "cuvée" : "cuvées",
          bottlesUnit:
            totalBottles === 1
              ? "bouteille en stock (Liedekerke)"
              : "bouteilles en stock (Liedekerke)",
          bottlesSectionEyebrow: "EN STOCK RÉEL EN CAVE",
          bottlesSectionTitle: "Cuvées correspondantes disponibles",
          viewAllShop: "Ouvrir dans le catalogue filtré",
          sommelierTitle: "Besoin d'un conseil sommelier personnalisé ?",
          sommelierBody:
            "Échangez directement avec Jurgen De Weghe à Liedekerke pour vos accords mets & vins, cadeaux d'affaires ou cartes Horeca.",
          whatsappCta: "Conseil WhatsApp",
          whatsappMsg: `Bonjour Jurgen, je consulte le guide "${guide.title.fr}" sur WeVino et souhaiterais un conseil personnalisé.`,
          siblingEyebrow: "POURSUIVRE LA LECTURE",
          siblingTitle: "Découvrir nos autres guides œnologiques",
          allGuides: "Tous les 8 guides",
          readLabel: "Lire",
        };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF6F0] relative z-10 pb-20">
      {/* Editorial Article Header */}
      <section className="pt-4 sm:pt-7 md:pt-9 pb-8 sm:pb-11 bg-gradient-to-b from-[#FAF6F0] via-[#FAF6F0] to-[#F3ECE0] border-b border-[#5E1724]/12">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-widest text-[#66585B] mb-4 sm:mb-5 min-w-0"
          >
            <Link
              href="/"
              className="hover:text-[#5E1724] transition-colors shrink-0"
            >
              WeVino
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <Link
              href="/guides"
              className="hover:text-[#5E1724] transition-colors shrink-0"
            >
              {copy.guidesBreadcrumb}
            </Link>
            <ChevronRight className="w-3 h-3 shrink-0 opacity-60" />
            <span className="text-[#5E1724] truncate">{guide.title[lang]}</span>
          </nav>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF0D7] border border-[#C8A253]/55 text-[10.5px] font-black uppercase tracking-[0.18em] text-[#5E1724]">
                <BookOpen className="w-3.5 h-3.5 text-[#785719]" />
                <span>{guide.category[lang]}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#5E1724]/12 text-[11px] font-semibold text-[#4A3D40]">
                <Clock className="w-3.5 h-3.5 text-[#785719]" />
                <span>
                  {guide.readingMinutes} {copy.minRead}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5E1724] text-[#FAF6F0] text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[#DFC078]" />
                <span>
                  {wines.length} {copy.cuveesUnit}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#5E1724]/15 text-[#190D10] text-[11px] font-bold">
                <PackageCheck className="w-3.5 h-3.5 text-[#176B4A]" />
                <span>
                  {totalBottles} {copy.bottlesUnit}
                </span>
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] tracking-tight leading-[1.08]">
              {guide.title[lang]}
            </h1>

            <p className="text-base sm:text-lg text-[#5E1724] font-medium leading-relaxed">
              {guide.subtitle[lang]}
            </p>

            <p className="text-sm sm:text-base text-[#3D3134] leading-relaxed pt-1">
              {guide.intro[lang]}
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Body + Practical Checklist */}
      <article className="container mx-auto px-4 md:px-8 max-w-5xl pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Subsections */}
          <div className="lg:col-span-8 space-y-6">
            {guide.sections.map((section, index) => (
              <section
                key={index}
                className="rounded-2xl bg-white border border-[#5E1724]/12 p-5 sm:p-7 shadow-[0_6px_22px_-12px_rgba(20,6,9,0.08)] space-y-2.5"
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#785719]">
                  0{index + 1}
                </p>
                <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#190D10] leading-snug">
                  {section.heading[lang]}
                </h2>
                <p className="text-sm sm:text-[15px] text-[#3D3134] leading-relaxed">
                  {section.body[lang]}
                </p>
              </section>
            ))}
          </div>

          {/* Practical Serving / Storage Checklist + Direct Sommelier Card */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-[#F3ECE0] border border-[#5E1724]/15 p-5 sm:p-6 space-y-4">
              <h2 className="font-editorial text-xl font-bold text-[#190D10] leading-snug">
                {guide.checklistTitle[lang]}
              </h2>
              <ul className="space-y-3">
                {guide.checklist.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#2F2427] leading-relaxed font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#176B4A] shrink-0 mt-0.5" />
                    <span>{item[lang]}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#5E1724]/12">
                <Link
                  href={guide.shopHref}
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  <span>{copy.viewAllShop}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#5E1724]/15 p-5 space-y-3 shadow-2xs">
              <h3 className="font-editorial text-lg font-bold text-[#190D10]">
                {copy.sommelierTitle}
              </h3>
              <p className="text-xs text-[#4A3D40] leading-relaxed">
                {copy.sommelierBody}
              </p>
              <a
                href={buildWhatsAppUrl(copy.whatsappMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#176B4A] hover:bg-[#11543A] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{copy.whatsappCta}</span>
              </a>
            </div>
          </aside>
        </div>
      </article>

      {/* Live Matching Wines Grid */}
      {wines.length > 0 && (
        <section className="container mx-auto px-4 md:px-8 max-w-7xl pt-12 sm:pt-16 mt-10 sm:mt-14 border-t border-[#5E1724]/12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-[10.5px] font-black uppercase tracking-[0.22em] text-[#785719] mb-1">
                {copy.bottlesSectionEyebrow}
              </p>
              <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#190D10]">
                {copy.bottlesSectionTitle} ({wines.length})
              </h2>
            </div>

            <Link
              href={guide.shopHref}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17] shrink-0"
            >
              <span>{copy.viewAllShop}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 items-stretch">
            {wines.map((wine) => (
              <ProductCard key={wine.id} product={wineToProduct(wine)} />
            ))}
          </div>
        </section>
      )}

      {/* Sibling Guides */}
      <section className="container mx-auto px-4 md:px-8 max-w-7xl mt-14 sm:mt-16 pt-10 border-t border-[#5E1724]/12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-[10.5px] font-black uppercase tracking-[0.22em] text-[#785719] mb-1">
              {copy.siblingEyebrow}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
              {copy.siblingTitle}
            </h2>
          </div>

          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17] shrink-0"
          >
            <span>{copy.allGuides}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-3 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
          {siblingGuides.map((item) => (
            <Link
              key={item.slug}
              href={`/guides/${item.slug}`}
              className="group shrink-0 snap-start w-[260px] sm:w-[285px] rounded-2xl bg-white hover:bg-[#5E1724] border border-[#5E1724]/15 hover:border-[#5E1724] p-4 sm:p-5 transition-all duration-200 shadow-2xs hover:shadow-md flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider text-[#785719] group-hover:text-[#DFC078]">
                  <span>{item.category[lang]}</span>
                  <span>{item.readingMinutes} min</span>
                </div>
                <h3 className="font-editorial text-lg font-bold text-[#190D10] group-hover:text-white leading-snug line-clamp-2 transition-colors">
                  {item.title[lang]}
                </h3>
                <p className="text-xs text-[#66585B] group-hover:text-[#FAF6F0]/80 line-clamp-2">
                  {item.subtitle[lang]}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#5E1724]/10 group-hover:border-white/15">
                <span className="font-mono text-[11px] font-bold text-[#5E1724] group-hover:text-[#DFC078]">
                  {item.totalCuvees} {copy.cuveesUnit}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5E1724] group-hover:text-white">
                  <span>{copy.readLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
