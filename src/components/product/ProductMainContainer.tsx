"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/api";
import { useCartStore } from "@/store/useCartStore";
import { formatRawPrice } from "@/utils/currency";
import { getProductPrice, getExclVatPrice } from "@/utils/pricing";
import {
  ShoppingBag,
  Truck,
  MapPin,
  ShieldCheck,
  Clock,
  Thermometer,
  Check,
  ChevronRight,
  Utensils,
  Minus,
  Plus,
  Wine,
  Award,
  ArrowRight,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";
import { RestockAlertBox } from "@/components/product/RestockAlertBox";
import { getSiblingVintages, type WineColor, type WineRegion } from "@/lib/data/wines";
import { REGION_SLUG_MAP } from "@/lib/data/regions";

interface ProductMainContainerProps {
  product: Product;
  relatedFlavors?: Product[];
  allProducts?: Product[];
}

const DE_PDP_CATALOG = {
  inclVatLabel: "MwSt. inkl.",
  exclVatLabel: "Exkl. MwSt.",
  bottlesLeft: "Fl. auf Lager",
  outOfStock: "Ausverkauft",
  addToCart: "In den Warenkorb",
  added: "Hinzugefügt",
  orderWhatsApp: "1-Klick WhatsApp",
};

const DE_PDP_COLORS: Record<string, string> = {
  rouge: "Rotwein",
  blanc: "Weißwein",
  bulles: "Champagner & Schaumwein",
  liquoreux: "Süßwein / Sauternes",
  rose: "Rosé",
};

export function ProductMainContainer({ product }: ProductMainContainerProps) {
  const { items, addItem } = useCartStore();
  const { lang: rawLang, vatMode, toggleVatMode } = useWeVinoStore();
  const lang = rawLang as "fr" | "nl" | "en" | "de";
  const copyMap = WEVINO_COPY as Record<string, (typeof WEVINO_COPY)["fr"]>;
  const localizedCopy = copyMap[lang];
  const t =
    localizedCopy?.catalog ?? (lang === "de" ? DE_PDP_CATALOG : WEVINO_COPY.fr.catalog);
  const colorLabels =
    localizedCopy?.colors ?? (lang === "de" ? DE_PDP_COLORS : WEVINO_COPY.fr.colors);

  const meta = product.metadata || {};
  const stock = product.stock_quantity ?? 0;
  const qtyInCart = items.find((i) => i.id === product.id)?.quantity ?? 0;
  const remainingStock = Math.max(0, stock - qtyInCart);

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const mainCtaRef = useRef<HTMLDivElement | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    const ctaEl = mainCtaRef.current;
    const footerEl = document.querySelector("footer");
    if (!ctaEl) return;

    let footerVisible = false;

    const sync = () => {
      const passedMainCta = ctaEl.getBoundingClientRect().bottom < 88;
      setShowStickyBar(passedMainCta && !footerVisible);
    };

    const footerObserver = footerEl
      ? new IntersectionObserver(
        (entries) => {
          footerVisible = entries[0]?.isIntersecting ?? false;
          sync();
        },
        { threshold: 0.02 }
      )
      : null;

    if (footerEl && footerObserver) footerObserver.observe(footerEl);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    sync();

    return () => {
      footerObserver?.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const effectiveQty =
    remainingStock > 0 ? Math.min(Math.max(1, qty), remainingStock) : 1;

  const name =
    typeof product.name === "object" && product.name !== null
      ? product.name[lang] || product.name.fr || product.name.ro || ""
      : product.name;

  const producer = String(meta.producer || product.brand || "");
  const region = String(meta.region || product.category || "Bordeaux");
  const appellation = String(meta.appellation || region);
  const country = String(meta.country || "France");
  const vintage = meta.vintage || "NV";
  const color = (meta.color as WineColor) || "rouge";
  const format = String(meta.format || "75 cl");
  const isMagnum = format.toLowerCase().includes("magnum");
  const grapes = String(meta.grapes || "");
  const drinkingWindow = String(meta.drinking_window || "2025 – 2035");
  const servingTemp = String(meta.serving_temp || "16 – 18 °C");
  const profile = meta.profile || { body: 4, tannins: 3, acidity: 3, complexity: 4 };

  const siblingVintages = getSiblingVintages(product.slug);

  const deTastingFallback = `${name}${appellation ? ` (${appellation})` : ""
    }${grapes ? ` · Rebsorten: ${grapes}` : ""} · Trinkreife: ${drinkingWindow}.`;

  const tastingNote =
    meta.tasting_notes?.[lang] ||
    (lang === "de"
      ? (typeof product.description === "object" && product.description !== null
        ? product.description.de
        : undefined) || deTastingFallback
      : meta.tasting_notes?.fr ||
      (typeof product.description === "object" && product.description !== null
        ? product.description[lang] || product.description.fr || ""
        : product.description));

  const pairingNote =
    meta.pairings?.[lang] || (lang === "de" ? "" : meta.pairings?.fr || "");

  const usesBottleIllustration = !product.image || product.image.includes("cutout");
  const illustrationCaption =
    lang === "nl"
      ? "Kelderillustratie · Echte foto op aanvraag"
      : lang === "en"
        ? "Cellar visual · Real bottle photo on request"
        : lang === "de"
          ? "Kelleransicht · Echtes Foto auf Anfrage"
          : "Visuel de cave · Photo réelle sur demande";

  const vintageNum = typeof vintage === "number" ? vintage : Number(vintage);
  const hasNumericVintage = Number.isFinite(vintageNum) && vintageNum > 1900;
  const derivedDecanting = (() => {
    if (typeof meta.decanting === "string" && meta.decanting.trim()) {
      return meta.decanting.trim();
    }
    if (color === "bulles") {
      return lang === "nl"
        ? "Niet karafferen · Serveren in tulpglas"
        : lang === "en"
          ? "No decanting · Serve in a tulip glass"
          : lang === "de"
            ? "Nicht dekantieren · Im Tulpenglas servieren"
            : "Pas de carafage · Service en flûte tulipe";
    }
    if (color === "liquoreux") {
      return lang === "nl"
        ? "Lichte beluchting 15–20 min indien gewenst"
        : lang === "en"
          ? "Light aeration 15–20 min if desired"
          : lang === "de"
            ? "Leichte Belüftung 15–20 Min. nach Wunsch"
            : "Aération légère 15–20 min si souhaité";
    }
    if (color === "blanc") {
      if (hasNumericVintage && vintageNum <= 2018) {
        return lang === "nl"
          ? "20–30 min vooraf openen (zacht karafferen optioneel)"
          : lang === "en"
            ? "Open 20–30 min before serving (gentle decant optional)"
            : lang === "de"
              ? "20–30 Min. vor dem Servieren öffnen (sanftes Dekantieren optional)"
              : "Ouvrir 20–30 min avant service (carafage doux facultatif)";
      }
      return lang === "nl"
        ? "15–20 min vooraf openen"
        : lang === "en"
          ? "Open 15–20 min before serving"
          : lang === "de"
            ? "15–20 Min. vor dem Servieren öffnen"
            : "Ouvrir 15–20 min avant service";
    }
    if (hasNumericVintage && vintageNum <= 2016) {
      return lang === "nl"
        ? "Voorzichtig karafferen tegen bezinksel (30–45 min)"
        : lang === "en"
          ? "Gentle decanting off sediment (30–45 min)"
          : lang === "de"
            ? "Vorsichtig vom Depot dekantieren (30–45 Min.)"
            : "Carafage délicat contre le dépôt (30–45 min)";
    }
    return lang === "nl"
      ? "Karafferen aanbevolen 45–60 min vooraf"
      : lang === "en"
        ? "Decant 45–60 min before serving"
        : lang === "de"
          ? "45–60 Min. vor dem Servieren dekantieren"
          : "Carafage conseillé 45–60 min avant service";
  })();

  const abv = typeof meta.abv === "string" && meta.abv.trim() ? meta.abv.trim() : null;
  const closure =
    typeof meta.closure === "string" && meta.closure.trim() ? meta.closure.trim() : null;
  const certification =
    typeof meta.certification === "string" && meta.certification.trim()
      ? meta.certification.trim()
      : null;
  const elevage =
    typeof meta.elevage === "string" && meta.elevage.trim() ? meta.elevage.trim() : null;
  const owcAvailable =
    typeof meta.owc_available === "boolean" ? meta.owc_available : null;
  const bottleCondition =
    meta.condition && typeof meta.condition === "object"
      ? (meta.condition as { level?: string; label?: string; capsule?: string })
      : null;
  const hasConditionDetails = Boolean(
    bottleCondition &&
    (bottleCondition.level || bottleCondition.label || bottleCondition.capsule)
  );
  const criticScores =
    Array.isArray(meta.critic_scores) && meta.critic_scores.length > 0
      ? (meta.critic_scores as Array<{ source: string; score: string }>)
      : null;
  const regionSlug = REGION_SLUG_MAP[region as WineRegion];

  const techSheetRows: Array<{ label: string; value: string }> = [
    ...(appellation.toLowerCase() !== region.toLowerCase()
      ? [
        {
          label: lang === "nl" ? "Appellatie" : "Appellation",
          value: appellation,
        },
      ]
      : []),
    ...(grapes
      ? [
        {
          label:
            lang === "nl"
              ? "Druivenrassen"
              : lang === "en"
                ? "Varietals"
                : lang === "de"
                  ? "Rebsorten"
                  : "Cépages",
          value: grapes,
        },
      ]
      : []),
    {
      label:
        lang === "nl"
          ? "Karafferen"
          : lang === "en"
            ? "Decanting"
            : lang === "de"
              ? "Dekantieren"
              : "Carafage",
      value: derivedDecanting,
    },
    ...(abv
      ? [
        {
          label:
            lang === "nl"
              ? "Alcoholpercentage"
              : lang === "en"
                ? "ABV"
                : lang === "de"
                  ? "Alkoholgehalt"
                  : "Degré d'alcool",
          value: abv,
        },
      ]
      : []),
    ...(closure
      ? [
        {
          label:
            lang === "nl"
              ? "Sluiting"
              : lang === "en"
                ? "Closure"
                : lang === "de"
                  ? "Verschluss"
                  : "Bouchage",
          value: closure,
        },
      ]
      : []),
    ...(certification
      ? [
        {
          label:
            lang === "nl"
              ? "Certificering"
              : lang === "en"
                ? "Certification"
                : lang === "de"
                  ? "Zertifizierung"
                  : "Certification",
          value: certification,
        },
      ]
      : []),
    ...(elevage
      ? [
        {
          label:
            lang === "nl"
              ? "Opvoeding"
              : lang === "en"
                ? "Ageing"
                : lang === "de"
                  ? "Ausbau"
                  : "Élevage",
          value: elevage,
        },
      ]
      : []),
    ...(owcAvailable !== null
      ? [
        {
          label:
            lang === "nl"
              ? "Originele kist (OWC)"
              : lang === "en"
                ? "Original Wooden Case"
                : lang === "de"
                  ? "Original-Holzkiste (OWC)"
                  : "Caisse bois (OWC)",
          value: owcAvailable
            ? lang === "nl"
              ? "Beschikbaar"
              : lang === "en"
                ? "Available"
                : lang === "de"
                  ? "Verfügbar"
                  : "Disponible"
            : lang === "nl"
              ? "Niet inbegrepen"
              : lang === "en"
                ? "Not included"
                : lang === "de"
                  ? "Nicht enthalten"
                  : "Non incluse",
        },
      ]
      : []),
    {
      label:
        lang === "nl"
          ? "Allergenen"
          : lang === "en"
            ? "Allergens"
            : lang === "de"
              ? "Allergene"
              : "Allergènes",
      value:
        lang === "nl"
          ? "Bevat sulfieten"
          : lang === "en"
            ? "Contains sulfites"
            : lang === "de"
              ? "Enthält Sulfite"
              : "Contient des sulfites",
    },
  ];

  const inclVat = getProductPrice(product.price, "EUR");
  const exclVat = getExclVatPrice(inclVat, meta.price_excl_vat);
  const unitPrice = vatMode === "incl" ? inclVat : exclVat;

  const handleAddToCellar = () => {
    if (remainingStock <= 0) return;
    const countToAdd = Math.min(effectiveQty, remainingStock);
    for (let i = 0; i < countToAdd; i++) {
      addItem(product);
    }
    setQty(1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const waQty = remainingStock > 0 ? effectiveQty : 1;

  const profileRows = [
    {
      label:
        lang === "nl"
          ? "Body / Kracht"
          : lang === "en"
            ? "Body & Power"
            : lang === "de"
              ? "Körper & Kraft"
              : "Corps & Puissance",
      val: profile.body,
    },
    {
      label:
        lang === "nl"
          ? "Structuur / Tannines"
          : lang === "en"
            ? "Tannin Structure"
            : lang === "de"
              ? "Struktur & Tannine"
              : "Tanins & Structure",
      val: profile.tannins,
    },
    {
      label:
        lang === "nl"
          ? "Frisheid"
          : lang === "en"
            ? "Freshness / Acidity"
            : lang === "de"
              ? "Frische & Säure"
              : "Fraîcheur & Tension",
      val: profile.acidity,
    },
    {
      label:
        lang === "nl"
          ? "Complexiteit"
          : lang === "en"
            ? "Complexity"
            : lang === "de"
              ? "Komplexität"
              : "Complexité",
      val: profile.complexity,
    },
  ];

  const cellarLabel =
    lang === "nl"
      ? "Kelder"
      : lang === "en"
        ? "Cellar"
        : lang === "de"
          ? "Weinkeller"
          : "Cave";
  const featuredLabel =
    lang === "nl"
      ? "Sommelier Selectie"
      : lang === "en"
        ? "Sommelier Pick"
        : lang === "de"
          ? "Sommelier-Wahl"
          : "Coup de cœur Sommelier";
  const rareLabel =
    lang === "nl"
      ? "Zeldzame Allocatie"
      : lang === "en"
        ? "Rare Allocation"
        : lang === "de"
          ? "Seltene Zuteilung"
          : "Allocation Rare";
  const maxInCartLabel =
    lang === "nl"
      ? "Max. voorraad in winkelmand"
      : lang === "en"
        ? "Max stock in bag"
        : lang === "de"
          ? "Max. Bestand im Warenkorb"
          : "Stock max au panier";
  const bottleShort = lang === "de" ? "Fl." : lang === "nl" ? "fl." : "btl";
  const vatInclShort =
    lang === "nl"
      ? "Incl. btw"
      : lang === "en"
        ? "Incl. VAT"
        : lang === "de"
          ? "MwSt. inkl."
          : "TVAC";
  const vatExclShort =
    lang === "nl"
      ? "Excl. btw"
      : lang === "en"
        ? "Excl. VAT"
        : lang === "de"
          ? "Exkl. MwSt."
          : "HTVA";
  const vatToggleLabel =
    lang === "nl"
      ? vatMode === "incl"
        ? "Excl. btw"
        : "Incl. 21% btw"
      : lang === "en"
        ? vatMode === "incl"
          ? "Excl. VAT"
          : "Incl. 21% VAT"
        : lang === "de"
          ? vatMode === "incl"
            ? "Exkl. MwSt."
            : "MwSt. inkl."
          : vatMode === "incl"
            ? "HTVA"
            : "TVAC 21%";
  const owcHint =
    lang === "nl"
      ? "Originele houten kist (OWC) / geschenkverpakking voor 6 of 12 fl.: te vermelden bij bestelling of via WhatsApp (volgens beschikbaarheid)."
      : lang === "en"
        ? "Original wooden case (OWC) / gift packaging for 6 or 12 btl: specify in order notes or via WhatsApp (subject to availability)."
        : lang === "de"
          ? "Original-Holzkiste (OWC) / Geschenkverpackung für 6 oder 12 Fl.: je nach Verfügbarkeit im Bestellhinweis oder per WhatsApp angeben."
          : "Caisse d'origine (OWC) / emballage cadeau pour 6 ou 12 btl : à préciser en remarque ou sur WhatsApp (selon disponibilité).";
  const isAddDisabled = stock <= 0 || remainingStock <= 0;

  return (
    <div className="w-full bg-[#FAF6F0] min-h-screen pt-[116px] lg:pt-[118px] pb-24 lg:pb-16">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        {/* Breadcrumb: compact on mobile, full on sm+ */}
        <nav className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#66585B] mb-4 sm:mb-6">
          <Link href="/" className="hidden sm:inline hover:text-[#5E1724]">
            WeVino
          </Link>
          <ChevronRight className="hidden sm:inline w-3 h-3" />
          <Link href="/shop" className="hover:text-[#5E1724]">
            {cellarLabel}
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href={`/shop?region=${encodeURIComponent(region)}`} className="hover:text-[#5E1724]">
            {region}
          </Link>
          <ChevronRight className="hidden sm:inline w-3 h-3" />
          <span className="hidden sm:inline text-[#5E1724] truncate">{name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left: Bottle Visual Stage (clean, zero overlay badges) */}
          <div className="lg:col-span-5 lg:sticky lg:top-[116px]">
            <div className="relative aspect-[4/4.1] sm:aspect-[4/4.6] rounded-xl overflow-hidden border border-[#5E1724]/10 bg-[#F5EFE6]">
              <WineBottleVisual
                name={String(name)}
                region={region}
                appellation={appellation}
                vintage={vintage}
                color={color}
                format={format}
              />
            </div>
            {usesBottleIllustration && (
              <p className="mt-2 px-3 text-center text-xs font-medium text-[#66585B] leading-snug">
                {illustrationCaption}
              </p>
            )}
          </div>

          {/* Right: Sommelier Sheet & Conversion */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#785719] flex flex-wrap items-center gap-1.5">
                  <span>{country}</span>
                  <span>·</span>
                  <Link
                    href={`/shop?region=${encodeURIComponent(region)}`}
                    className="hover:text-[#5E1724] hover:underline"
                  >
                    {region}
                  </Link>
                  {appellation.toLowerCase() !== region.toLowerCase() && (
                    <>
                      <span>·</span>
                      <Link
                        href={`/shop?appellation=${encodeURIComponent(appellation)}`}
                        className="hover:text-[#5E1724] hover:underline"
                      >
                        {appellation}
                      </Link>
                    </>
                  )}
                </p>
                <span
                  className={`text-xs font-bold ${stock <= 0 ? "text-zinc-500" : stock <= 3 ? "text-[#9A4708]" : "text-[#176B4A]"
                    }`}
                >
                  {stock <= 0 ? t.outOfStock : `${stock} ${bottleShort}`}
                </span>
              </div>
              <h1 className="font-editorial text-3xl sm:text-5xl md:text-6xl font-bold text-[#190D10] leading-[1.06]">
                {name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#3D3134]">
                {producer && !String(name).toLowerCase().includes(producer.toLowerCase()) && (
                  <>
                    <Link
                      href={`/shop?q=${encodeURIComponent(producer)}`}
                      className="font-bold text-[#5E1724] hover:underline"
                    >
                      {producer}
                    </Link>
                    <span className="text-[#66585B]">·</span>
                  </>
                )}
                {region.toLowerCase() !== "champagne" && (
                  <>
                    <span>{colorLabels[color]}</span>
                    <span className="text-[#66585B]">·</span>
                  </>
                )}
                <span className={isMagnum ? "font-mono font-bold text-[#5E1724]" : "font-mono"}>
                  {format}
                </span>
                {Boolean(meta.is_rare) && (
                  <>
                    <span className="text-[#66585B]">·</span>
                    <span className="text-xs font-bold text-[#5E1724]">{rareLabel}</span>
                  </>
                )}
              </div>
            </div>

            {/* Sibling Vintages Switcher */}
            {siblingVintages.length > 1 && (
              <div className="rounded-xl bg-white border border-[#5E1724]/12 p-4 space-y-2.5">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#5E1724]">
                  {lang === "nl"
                    ? "Beschikbare jaargangen in kelder"
                    : lang === "en"
                      ? "Available cellar vintages"
                      : lang === "de"
                        ? "Verfügbare Jahrgänge im Keller"
                        : "Millésimes disponibles en cave"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {siblingVintages.map((sib) => {
                    const isCurrent = sib.slug === product.slug;
                    const sibPrice =
                      vatMode === "incl" ? sib.priceInclVat : sib.priceExclVat;
                    return (
                      <Link
                        key={sib.slug}
                        href={`/product/${sib.slug}`}
                        className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-xs transition-all flex items-center gap-2 ${isCurrent
                            ? "bg-[#5E1724] text-white border-[#5E1724] shadow-xs"
                            : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]"
                          }`}
                      >
                        <span className="font-mono font-black">{sib.vintage}</span>
                        <span
                          className={`font-mono text-xs ${isCurrent ? "text-[#E8CFA0]" : "text-[#3D3134]"
                            }`}
                        >
                          {formatRawPrice(sibPrice)}
                        </span>
                        <span
                          className={`text-xs font-bold ${isCurrent ? "text-white" : "text-[#176B4A]"
                            }`}
                        >
                          ({sib.stock} {bottleShort})
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dual VAT Pricing Card */}
            <div className="rounded-xl bg-white border border-[#5E1724]/10 p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-mono text-2xl sm:text-4xl font-black text-[#5E1724]">
                      {formatRawPrice(unitPrice)}
                    </span>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#66585B]">
                      {vatMode === "incl" ? t.inclVatLabel : t.exclVatLabel} / {bottleShort}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#66585B] mt-1">
                    {vatMode === "incl"
                      ? `${formatRawPrice(exclVat)} ${t.exclVatLabel}`
                      : `${formatRawPrice(inclVat)} ${t.inclVatLabel}`}
                  </p>
                </div>

                <button
                  onClick={toggleVatMode}
                  className="shrink-0 min-h-[44px] px-3.5 py-2 sm:px-4 rounded-lg border border-[#5E1724]/25 bg-[#FAF6F0] hover:bg-[#5E1724] hover:text-white text-[#5E1724] text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer"
                >
                  {vatToggleLabel}
                </button>
              </div>

              {stock > 0 && (
                <div className="pt-3 border-t border-[#5E1724]/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#66585B]">
                        {lang === "nl"
                          ? "Aantal"
                          : lang === "en"
                            ? "Quantity"
                            : lang === "de"
                              ? "Menge"
                              : "Quantité"}
                        :
                      </span>

                      {remainingStock > 0 && (
                        /* Exact - / + Stepper */
                        <div className="inline-flex items-center rounded-lg border border-[#5E1724]/20 bg-[#FAF6F0] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setQty(Math.max(1, effectiveQty - 1))}
                            disabled={effectiveQty <= 1}
                            aria-label={
                              lang === "nl"
                                ? "Aantal verlagen"
                                : lang === "en"
                                  ? "Decrease quantity"
                                  : lang === "de"
                                    ? "Menge verringern"
                                    : "Diminuer la quantité"
                            }
                            className="w-11 h-11 flex items-center justify-center text-[#190D10] hover:bg-[#EFE6D8] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-3.5 font-mono text-sm font-black text-[#190D10] min-w-[2.5rem] text-center">
                            {effectiveQty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setQty(Math.min(remainingStock, effectiveQty + 1))
                            }
                            disabled={effectiveQty >= remainingStock}
                            aria-label={
                              lang === "nl"
                                ? "Aantal verhogen"
                                : lang === "en"
                                  ? "Increase quantity"
                                  : lang === "de"
                                    ? "Menge erhöhen"
                                    : "Augmenter la quantité"
                            }
                            className="w-11 h-11 flex items-center justify-center text-[#190D10] hover:bg-[#EFE6D8] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {effectiveQty >= 6 && (
                    <p className="text-xs leading-snug font-semibold text-[#5E1724]">
                      {owcHint}
                    </p>
                  )}

                  {qtyInCart > 0 && (
                    <p className="text-xs font-semibold text-[#5E1724]">
                      {qtyInCart}{" "}
                      {lang === "nl"
                        ? `in uw winkelmand (${remainingStock} nog beschikbaar)`
                        : lang === "en"
                          ? `already in bag (${remainingStock} remaining)`
                          : lang === "de"
                            ? `bereits im Warenkorb (${remainingStock} noch verfügbar)`
                            : `déjà dans votre panier (${remainingStock} restante${remainingStock > 1 ? "s" : ""})`}
                    </p>
                  )}
                </div>
              )}

              <div ref={mainCtaRef} className="pt-1">
                <button
                  onClick={handleAddToCellar}
                  disabled={isAddDisabled}
                  className={`w-full py-4 px-5 rounded-lg font-bold text-sm tracking-tight flex items-center justify-center gap-2 transition-all ${isAddDisabled
                      ? "bg-zinc-200 text-zinc-600 cursor-not-allowed"
                      : added
                        ? "bg-[#176B4A] text-white cursor-pointer"
                        : "bg-[#5E1724] hover:bg-[#3D0E17] text-white shadow-md cursor-pointer"
                    }`}
                >
                  {added ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <ShoppingBag
                      className={`w-4 h-4 ${isAddDisabled ? "text-zinc-500" : "text-[#DFC078]"}`}
                    />
                  )}
                  <span>
                    {stock <= 0
                      ? t.outOfStock
                      : remainingStock <= 0
                        ? maxInCartLabel
                        : added
                          ? t.added
                          : t.addToCart}
                  </span>
                </button>
              </div>
            </div>

            {(stock <= 3 || Boolean(meta.is_rare) || stock <= 0) && (
              <RestockAlertBox
                wineSlug={product.slug}
                wineName={String(name)}
                stock={stock}
                isRare={Boolean(meta.is_rare)}
              />
            )}

            {/* Unified Sommelier & Technical Sheet Card */}
            <div className="rounded-xl bg-white border border-[#5E1724]/10 p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#190D10] mb-2">
                  {lang === "nl"
                    ? "Proefnotitie & Gastronomie"
                    : lang === "en"
                      ? "Sommelier Tasting Note"
                      : lang === "de"
                        ? "Verkostungsnotiz & Speiseempfehlung"
                        : "Note de Dégustation & Accords"}
                </h2>
                <p className="text-sm sm:text-base text-[#2D2225] leading-relaxed">{tastingNote}</p>
                {pairingNote && (
                  <p className="text-sm sm:text-base text-[#5E1724] font-semibold mt-3 pt-3 border-t border-[#5E1724]/10 flex items-start gap-2">
                    <Utensils className="w-4 h-4 text-[#785719] mt-0.5 shrink-0" />
                    <span>{pairingNote}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profileRows.map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs sm:text-sm font-bold text-[#190D10]">
                      <span>{row.label}</span>
                      <span className="font-mono text-[#5E1724]">{row.val}/5</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 h-1.5">
                      {[1, 2, 3, 4, 5].map((step) => (
                        <div
                          key={step}
                          className={`rounded-full ${step <= row.val ? "bg-[#5E1724]" : "bg-[#EFE6D8]"
                            }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 border-t border-[#5E1724]/10 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#785719] shrink-0" />
                  <span className="text-xs font-bold uppercase text-[#66585B]">
                    {lang === "nl"
                      ? "Drinkvenster:"
                      : lang === "en"
                        ? "Drinking Window:"
                        : lang === "de"
                          ? "Trinkreife:"
                          : "Apogée :"}
                  </span>
                  <span className="font-mono font-bold text-[#190D10]">{drinkingWindow}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-[#785719] shrink-0" />
                  <span className="text-xs font-bold uppercase text-[#66585B]">
                    {lang === "de" ? "Service:" : "Service :"}
                  </span>
                  <span className="font-mono font-bold text-[#190D10]">{servingTemp}</span>
                </div>
              </div>

              {/* Technical Sheet & Provenance */}
              <div className="pt-5 border-t border-[#5E1724]/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-xl font-bold text-[#190D10] flex items-center gap-2">
                    <Wine className="w-4 h-4 text-[#785719] shrink-0" />
                    <span>
                      {lang === "nl"
                        ? "Technische fiche"
                        : lang === "en"
                          ? "Technical Sheet"
                          : lang === "de"
                            ? "Wein-Steckbrief"
                            : "Fiche Technique"}
                    </span>
                  </h3>
                  {regionSlug && (
                    <Link
                      href={`/vins/${regionSlug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#5E1724] hover:text-[#3D0E17] hover:underline"
                    >
                      <span>
                        {lang === "nl"
                          ? `Terroirgids ${region}`
                          : lang === "en"
                            ? `${region} Terroir Guide`
                            : lang === "de"
                              ? `Terroir-Guide ${region}`
                              : `Guide ${region}`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                  {techSheetRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col border-b border-[#5E1724]/10 pb-2"
                    >
                      <dt className="text-xs font-bold uppercase tracking-wider text-[#66585B]">
                        {row.label}
                      </dt>
                      <dd className="font-semibold text-[#190D10] mt-0.5 leading-snug">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="flex items-center gap-2 text-xs text-[#3D3134] pt-1">
                  <ShieldCheck className="w-4 h-4 text-[#785719] shrink-0" />
                  <span>
                    {lang === "nl"
                      ? "Kelder Liedekerke · Fysiek gecontroleerd vóór verzending."
                      : lang === "en"
                        ? "Liedekerke cellar · Physically inspected before dispatch."
                        : lang === "de"
                          ? "Keller Liedekerke · Physisch geprüft vor Versand."
                          : "Cave Liedekerke · Contrôle physique avant expédition."}
                  </span>
                </div>
                {hasConditionDetails && bottleCondition && (
                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#190D10]">
                    {bottleCondition.level && (
                      <span>
                        <strong className="text-[#66585B]">
                          {lang === "nl"
                            ? "Niveau:"
                            : lang === "en"
                              ? "Level:"
                              : lang === "de"
                                ? "Füllstand:"
                                : "Niveau :"}
                        </strong>{" "}
                        {bottleCondition.level}
                      </span>
                    )}
                    {bottleCondition.label && (
                      <span>
                        <strong className="text-[#66585B]">
                          {lang === "nl"
                            ? "Etiket:"
                            : lang === "en"
                              ? "Label:"
                              : lang === "de"
                                ? "Etikett:"
                                : "Étiquette :"}
                        </strong>{" "}
                        {bottleCondition.label}
                      </span>
                    )}
                    {bottleCondition.capsule && (
                      <span>
                        <strong className="text-[#66585B]">
                          {lang === "nl"
                            ? "Capsule:"
                            : lang === "en"
                              ? "Capsule:"
                              : lang === "de"
                                ? "Kapsel:"
                                : "Capsule :"}
                        </strong>{" "}
                        {bottleCondition.capsule}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Optional Critic Scores (only when real scores exist) */}
              {criticScores && (
                <div className="pt-2 border-t border-[#5E1724]/10 space-y-2.5">
                  <p className="text-xs font-black uppercase tracking-wider text-[#5E1724] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#785719] shrink-0" />
                    <span>
                      {lang === "nl"
                        ? "Beoordelingen & Pers"
                        : lang === "en"
                          ? "Critic Scores"
                          : lang === "de"
                            ? "Bewertungen"
                            : "Notes & Critiques"}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {criticScores.map((cs, idx) => (
                      <div
                        key={`${cs.source}-${idx}`}
                        className="px-3.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/12 text-xs flex items-center gap-2"
                      >
                        <span className="font-semibold text-[#3D3134]">{cs.source}</span>
                        <span className="font-mono font-black text-[#5E1724]">{cs.score}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Compact Logistics Strip */}
            <div className="rounded-xl bg-white border border-[#5E1724]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#3D3134]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#5E1724] shrink-0" />
                <span>
                  <strong className="text-[#190D10]">
                    {lang === "nl"
                      ? "Gratis afhaling:"
                      : lang === "en"
                        ? "Free pickup:"
                        : lang === "de"
                          ? "Gratis Abholung:"
                          : "Retrait gratuit :"}
                  </strong>{" "}
                  Liedekerke
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#5E1724] shrink-0" />
                <span>
                  <strong className="text-[#190D10]">DPD 48h:</strong> BE €12 · NL/LU/DE €18 · FR €25{" "}
                  <span className="text-[#66585B]">
                    ·{" "}
                    {lang === "nl"
                      ? "Breukvrije verpakking"
                      : lang === "en"
                        ? "Break-proof packaging"
                        : lang === "de"
                          ? "Bruchsichere Verpackung"
                          : "Emballage anti-casse"}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Conversion Bar (only when main CTA & footer are out of view) */}
      {showStickyBar && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-[#5E1724]/15 px-4 py-3 shadow-[0_-10px_30px_rgba(20,6,9,0.12)] flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="font-mono text-base font-black text-[#5E1724] leading-none">
              {formatRawPrice(unitPrice * waQty)}
            </p>
            <p className="text-xs font-bold text-[#3D3134] mt-0.5">
              {waQty} {bottleShort} · {vatMode === "incl" ? vatInclShort : vatExclShort}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleAddToCellar}
              disabled={isAddDisabled}
              className={`h-11 px-4 rounded-lg flex items-center justify-center gap-1.5 text-xs font-bold ${isAddDisabled
                  ? "bg-zinc-200 text-zinc-600 cursor-not-allowed"
                  : "bg-[#5E1724] text-white cursor-pointer"
                }`}
            >
              {added ? (
                <Check className="w-4 h-4" />
              ) : (
                <ShoppingBag
                  className={`w-4 h-4 ${isAddDisabled ? "text-zinc-500" : "text-[#DFC078]"}`}
                />
              )}
              <span>
                {stock <= 0
                  ? t.outOfStock
                  : remainingStock <= 0
                    ? "Max"
                    : added
                      ? t.added
                      : lang === "nl"
                        ? "Bestel"
                        : lang === "en"
                          ? "Add"
                          : lang === "de"
                            ? "Bestellen"
                            : "Ajouter"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
