"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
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
  ExternalLink,
  FileText,
  Leaf,
  ZoomIn,
  X,
  Lock,
  Mail,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WeVinoPaymentBadges } from "@/components/ui/WeVinoPaymentBadges";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";
import { RestockAlertBox } from "@/components/product/RestockAlertBox";
import { getSiblingVintages, type WineColor, type WineRegion } from "@/lib/data/wines";
import { isRealWineImage, type WineELabelData } from "@/lib/data/wine-media";
import { REGION_SLUG_MAP } from "@/lib/data/regions";
import { COUNTRY_OPTIONS } from "@/utils/shipping";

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
};

const DE_PDP_COLORS: Record<string, string> = {
  rouge: "Rotwein",
  blanc: "Weißwein",
  bulles: "Champagner & Schaumwein",
  liquoreux: "Süßwein / Sauternes",
  rose: "Rosé",
};

export function ProductMainContainer({ product, allProducts = [] }: ProductMainContainerProps) {
  const { items, addItem } = useCartStore();
  const { vatMode, toggleVatMode, shippingConfig, businessConfig } = useWeVinoStore();
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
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
  const touchStartXRef = useRef<number | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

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

  const realImages = (
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image]
  ).filter((img) => isRealWineImage(img));
  const usesBottleIllustration = realImages.length === 0;
  const activeRealImage = realImages[activeImageIdx] || realImages[0] || null;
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

  const eLabel =
    meta.e_label && typeof meta.e_label === "object"
      ? (meta.e_label as WineELabelData)
      : null;
  const abv =
    typeof meta.abv === "string" && meta.abv.trim()
      ? meta.abv.trim()
      : eLabel?.abv || null;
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
        eLabel?.allergens?.[lang] ||
        (lang === "nl"
          ? "Bevat sulfieten"
          : lang === "en"
            ? "Contains sulfites"
            : lang === "de"
              ? "Enthält Sulfite"
              : "Contient des sulfites"),
    },
  ];

  const inclVat = getProductPrice(product.price, "EUR");
  const exclVat = getExclVatPrice(inclVat, meta.price_excl_vat);
  const unitPrice = vatMode === "incl" ? inclVat : exclVat;

  const existingCartInclEur = items.reduce(
    (sum, it) => sum + getProductPrice(it.price, "EUR") * it.quantity,
    0
  );
  const projectedTotalInclEur = Number(
    (existingCartInclEur + inclVat * (remainingStock > 0 ? effectiveQty : 0)).toFixed(2)
  );
  const freeShippingActive =
    shippingConfig.freeShippingEnabled && shippingConfig.freeShippingThresholdEur > 0;
  const freeShippingRemainingEur = freeShippingActive
    ? Math.max(0, Number((shippingConfig.freeShippingThresholdEur - projectedTotalInclEur).toFixed(2)))
    : 0;
  const freeShippingPct = freeShippingActive
    ? Math.min(100, Math.round((projectedTotalInclEur / shippingConfig.freeShippingThresholdEur) * 100))
    : 0;
  const quickPickQuantities = [1, 3, 6, 12].filter((q) => q <= remainingStock);
  const conciergeCity = businessConfig.city || "Liedekerke";
  const displayQty = remainingStock > 0 ? effectiveQty : 1;
  const safeRealImgIndex = realImages[activeImageIdx] ? activeImageIdx : 0;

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
      ? "Originele houten kist (OWC) / geschenkverpakking voor 6 of 12 fl.: te vermelden bij bestelling of via ons contactformulier (volgens beschikbaarheid)."
      : lang === "en"
        ? "Original wooden case (OWC) / gift packaging for 6 or 12 btl: specify in order notes or via our contact form (subject to availability)."
        : lang === "de"
          ? "Original-Holzkiste (OWC) / Geschenkverpackung für 6 oder 12 Fl.: je nach Verfügbarkeit im Bestellhinweis oder über unser Kontaktformular angeben."
          : "Caisse d'origine (OWC) / emballage cadeau pour 6 ou 12 btl : à préciser en remarque ou via notre page contact (selon disponibilité).";
  const isAddDisabled = stock <= 0 || remainingStock <= 0;

  const hasELabel = Boolean(
    eLabel &&
      (eLabel.energyKcalPer100ml !== undefined ||
        eLabel.ingredients ||
        eLabel.productionNotes ||
        eLabel.eLabelUrl)
  );
  const hasELabelNutrition = Boolean(
    eLabel &&
      (eLabel.energyKjPer100ml !== undefined ||
        eLabel.energyKcalPer100ml !== undefined)
  );
  const hasELabelDetails = Boolean(
    eLabel &&
      (eLabel.productionNotes?.[lang] ||
        eLabel.ingredients?.[lang] ||
        eLabel.bottledBy ||
        eLabel.ean ||
        eLabel.eLabelUrl ||
        eLabel.techSheetUrl)
  );

  return (
    <div className="w-full bg-[#FAF6F0] pt-[118px] md:pt-32 lg:pt-[132px] pb-8 lg:pb-10">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        {/* Compact Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#66585B] mb-3 sm:mb-5">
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

        {/* Band 1: Balanced Conversion Hero (Gallery + Buy Box) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
          {/* Left: Bottle Gallery + In-Frame Switcher + Lightbox + Desktop Trust Tiles */}
          <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-32">
            <div
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (realImages.length <= 1 || touchStartXRef.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                const diff = endX - touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(diff) < 36) return;
                setActiveImageIdx((prev) =>
                  diff < 0
                    ? (prev + 1) % realImages.length
                    : (prev - 1 + realImages.length) % realImages.length
                );
              }}
              className="relative aspect-[4/5] max-h-[410px] sm:max-h-[480px] lg:max-h-[540px] w-full rounded-2xl overflow-hidden border border-[#5E1724]/12 bg-[#ECE6DD]"
            >
              {activeRealImage ? (
                <>
                  <Image
                    src={activeRealImage}
                    alt={`${String(name)}${appellation ? ` — ${appellation}` : ""}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    priority
                    className="object-cover object-center"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={
                      lang === "nl"
                        ? "Afbeelding vergroten"
                        : lang === "en"
                          ? "Zoom bottle photo"
                          : lang === "de"
                            ? "Flaschenfoto vergrößern"
                            : "Agrandir la photo"
                    }
                    className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md border border-[#5E1724]/15 text-[#190D10] hover:text-[#5E1724] shadow-xs flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <WineBottleVisual
                  name={String(name)}
                  region={region}
                  appellation={appellation}
                  vintage={vintage}
                  color={color}
                  format={format}
                />
              )}

              {realImages.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Bottle views"
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center p-1 rounded-full bg-white/92 backdrop-blur-md border border-[#5E1724]/15 shadow-sm"
                >
                  {realImages.map((imgSrc, idx) => {
                    const isBackView = idx === 1;
                    const viewLabel = isBackView
                      ? lang === "nl"
                        ? "Achteretiket"
                        : lang === "en"
                          ? "Back label"
                          : lang === "de"
                            ? "Rücketikett"
                            : "Contre-étiquette"
                      : lang === "nl"
                        ? "Fles"
                        : lang === "en"
                          ? "Bottle"
                          : lang === "de"
                            ? "Flasche"
                            : "Bouteille";
                    const selected = safeRealImgIndex === idx;
                    return (
                      <button
                        key={imgSrc}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#5E1724] text-white"
                            : "text-[#3D3134] hover:text-[#5E1724]"
                        }`}
                      >
                        {viewLabel}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {usesBottleIllustration && (
              <p className="px-3 text-center text-xs font-medium text-[#66585B] leading-snug">
                {illustrationCaption}
              </p>
            )}

            {/* Desktop Cellar Assurance Strip */}
            <div className="hidden lg:grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-white border border-[#5E1724]/10 p-3 text-center">
                <ShieldCheck className="w-4 h-4 text-[#785719] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#190D10] leading-tight">
                  {lang === "nl"
                    ? "Kelder 12°C"
                    : lang === "en"
                      ? "12°C Cellar"
                      : lang === "de"
                        ? "12°C Keller"
                        : "Cave à 12°C"}
                </p>
                <p className="text-[10px] text-[#66585B] mt-0.5 truncate">{conciergeCity}</p>
              </div>
              <div className="rounded-xl bg-white border border-[#5E1724]/10 p-3 text-center">
                <Truck className="w-4 h-4 text-[#785719] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#190D10] leading-tight">
                  DPD 48h
                </p>
                <p className="text-[10px] text-[#66585B] mt-0.5 truncate">
                  {lang === "nl"
                    ? "Breukvrij"
                    : lang === "en"
                      ? "Break-proof"
                      : lang === "de"
                        ? "Bruchsicher"
                        : "Anti-casse"}
                </p>
              </div>
              <div className="rounded-xl bg-white border border-[#5E1724]/10 p-3 text-center">
                <Lock className="w-4 h-4 text-[#785719] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#190D10] leading-tight">
                  {lang === "nl"
                    ? "Veilig betalen"
                    : lang === "en"
                      ? "Secure pay"
                      : lang === "de"
                        ? "Sicher zahlen"
                        : "Paiement sûr"}
                </p>
                <p className="text-[10px] text-[#66585B] mt-0.5 truncate">Stripe · SEPA</p>
              </div>
            </div>
          </div>

          {/* Right: Title, Vintages & High-Converting Buy Box */}
          <div className="lg:col-span-7 space-y-4 lg:space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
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
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    stock <= 0
                      ? "bg-zinc-200 text-zinc-600"
                      : stock <= 3
                        ? "bg-amber-50 text-[#9A4708] border border-amber-200"
                        : "bg-[#176B4A]/10 text-[#176B4A]"
                  }`}
                >
                  {stock <= 0 ? t.outOfStock : `${stock} ${bottleShort}`}
                </span>
              </div>
              <h1 className="font-editorial text-2xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#190D10] leading-[1.08]">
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
              <div className="rounded-2xl bg-white border border-[#5E1724]/12 p-4 space-y-2.5">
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
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs transition-all flex items-center gap-2 ${isCurrent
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
            <div className="rounded-2xl bg-white border border-[#5E1724]/10 p-4 sm:p-6 space-y-4">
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
                  className="shrink-0 min-h-[40px] px-3.5 py-2 sm:px-4 rounded-full border border-[#5E1724]/25 bg-[#FAF6F0] hover:bg-[#5E1724] hover:text-white text-[#5E1724] text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer"
                >
                  {vatToggleLabel}
                </button>
              </div>

              {stock > 0 && (
                <div className="pt-3 border-t border-[#5E1724]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
                        <div className="inline-flex items-center rounded-xl border border-[#5E1724]/20 bg-[#FAF6F0] overflow-hidden">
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

                    {quickPickQuantities.length >= 2 && (
                      <div className="flex items-center gap-1.5">
                        {quickPickQuantities.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setQty(preset)}
                            className={`h-9 px-2.5 rounded-lg border font-mono text-xs font-bold transition-colors cursor-pointer ${
                              effectiveQty === preset
                                ? "bg-[#5E1724] text-white border-[#5E1724]"
                                : "bg-[#FAF6F0] text-[#3D3134] border-[#5E1724]/15 hover:border-[#5E1724]/40"
                            }`}
                          >
                            {preset === 6 && !isMagnum ? "6 · OWC" : preset}
                          </button>
                        ))}
                      </div>
                    )}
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

              {/* Live Free-Shipping Progress Bar */}
              {freeShippingActive && (
                <div className="rounded-xl bg-[#FAF6F0] border border-[#5E1724]/10 px-3.5 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#2D2225]">
                      {freeShippingRemainingEur <= 0
                        ? lang === "nl"
                          ? "Gratis DPD-levering ontgrendeld"
                          : lang === "en"
                            ? "Free DPD shipping unlocked"
                            : lang === "de"
                              ? "Kostenloser DPD-Versand aktiv"
                              : "Livraison DPD offerte débloquée"
                        : lang === "nl"
                          ? `Nog ${formatRawPrice(freeShippingRemainingEur)} tot gratis levering`
                          : lang === "en"
                            ? `${formatRawPrice(freeShippingRemainingEur)} away from free shipping`
                            : lang === "de"
                              ? `Noch ${formatRawPrice(freeShippingRemainingEur)} bis zum Gratisversand`
                              : `Plus que ${formatRawPrice(freeShippingRemainingEur)} pour la livraison offerte`}
                    </span>
                    <span className="font-mono font-bold text-[#5E1724] shrink-0">
                      {freeShippingPct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EFE6D8] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        freeShippingRemainingEur <= 0 ? "bg-[#176B4A]" : "bg-[#5E1724]"
                      }`}
                      style={{ width: `${freeShippingPct}%` }}
                    />
                  </div>
                </div>
              )}

              <div ref={mainCtaRef} className="space-y-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleAddToCellar}
                  disabled={isAddDisabled}
                  className={`w-full py-4 px-5 rounded-2xl font-bold text-sm tracking-tight flex items-center justify-center gap-2 transition-all ${isAddDisabled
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

                {(qtyInCart > 0 || added) && (
                  <Link
                    href="/checkout"
                    className="w-full h-11 px-4 rounded-xl border border-[#5E1724]/25 bg-[#FAF6F0] hover:bg-[#5E1724] text-[#5E1724] hover:text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors no-underline"
                  >
                    <span>
                      {lang === "nl"
                        ? `Nu afrekenen (${qtyInCart} ${bottleShort})`
                        : lang === "en"
                          ? `Proceed to checkout (${qtyInCart} ${bottleShort})`
                          : lang === "de"
                            ? `Zur Kasse (${qtyInCart} ${bottleShort})`
                            : `Finaliser la commande (${qtyInCart} ${bottleShort})`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}

                <WeVinoPaymentBadges className="pt-1" />
              </div>

              <div className="pt-2 border-t border-[#5E1724]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B4D50]">
                <span>
                  {lang === "nl"
                    ? `Gratis afhaling te ${conciergeCity} · Btw-factuur PDF`
                    : lang === "en"
                      ? `Free pickup in ${conciergeCity} · Instant VAT PDF`
                      : lang === "de"
                        ? `Gratis Abholung in ${conciergeCity} · MwSt.-PDF`
                        : `Retrait gratuit ${conciergeCity} · Facture TVA PDF`}
                </span>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 font-bold text-[#5E1724] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>
                    {lang === "nl"
                      ? "Advies van ons team"
                      : lang === "en"
                        ? "Ask our cellar team"
                        : lang === "de"
                          ? "Weinberatung anfragen"
                          : "Conseil caviste"}
                  </span>
                </Link>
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
          </div>
        </div>

        {/* Band 2, Row 1: Editorial Tasting Sheet & Technical Sheet (height-matched) */}
        <div className="mt-8 lg:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Sommelier Tasting Note & Gastronomy */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-[#5E1724]/10 p-5 sm:p-6 flex flex-col justify-between gap-6">
            <div className="space-y-6">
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

              <div className="space-y-3">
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
                <p className="text-[11px] text-[#66585B]">
                  {lang === "nl"
                    ? "Stijlprofiel volgens appelatie en kelderrijping."
                    : lang === "en"
                      ? "Stylistic cellar profile by appellation and vintage."
                      : lang === "de"
                        ? "Stilprofil nach Appellation und Reife."
                        : "Profil stylistique indicatif selon l'appellation et le millésime."}
                </p>
              </div>
            </div>

            <div className="space-y-4">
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

              {criticScores && (
                <div className="pt-4 border-t border-[#5E1724]/10 space-y-2.5">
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
                        className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/12 text-xs flex items-center gap-2"
                      >
                        <span className="font-semibold text-[#3D3134]">{cs.source}</span>
                        <span className="font-mono font-black text-[#5E1724]">{cs.score}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Technical Sheet & Cellar Condition */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-[#5E1724]/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-4">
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

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                {techSheetRows.map((row) => {
                  const isWide = row.value.length > 26;
                  return (
                    <div
                      key={row.label}
                      className={`rounded-xl bg-[#FAF6F0]/80 border border-[#5E1724]/10 px-3.5 py-2.5 flex flex-col justify-center ${isWide ? "sm:col-span-2" : ""
                        }`}
                    >
                      <dt className="text-[10.5px] font-bold uppercase tracking-wider text-[#785719]">
                        {row.label}
                      </dt>
                      <dd className="font-semibold text-[#190D10] mt-0.5 leading-snug">
                        {row.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="rounded-xl bg-[#FAF6F0] border border-[#5E1724]/12 px-3.5 py-3 space-y-2">
              <div className="flex items-start gap-2.5 text-xs font-medium text-[#2D2225]">
                <ShieldCheck className="w-4 h-4 text-[#785719] shrink-0 mt-0.5" />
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
                <div className="flex flex-wrap gap-2 pt-1.5 border-t border-[#5E1724]/10 text-xs text-[#190D10]">
                  {bottleCondition.level && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#5E1724]/10">
                      <strong className="text-[#66585B]">
                        {lang === "nl"
                          ? "Niveau:"
                          : lang === "en"
                            ? "Level:"
                            : lang === "de"
                              ? "Füllstand:"
                              : "Niveau :"}
                      </strong>
                      <span>{bottleCondition.level}</span>
                    </span>
                  )}
                  {bottleCondition.label && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#5E1724]/10">
                      <strong className="text-[#66585B]">
                        {lang === "nl"
                          ? "Etiket:"
                          : lang === "en"
                            ? "Label:"
                            : lang === "de"
                              ? "Etikett:"
                              : "Étiquette :"}
                      </strong>
                      <span>{bottleCondition.label}</span>
                    </span>
                  )}
                  {bottleCondition.capsule && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#5E1724]/10">
                      <strong className="text-[#66585B]">
                        {lang === "nl"
                          ? "Capsule:"
                          : lang === "en"
                            ? "Capsule:"
                            : lang === "de"
                              ? "Kapsel:"
                              : "Capsule :"}
                      </strong>
                      <span>{bottleCondition.capsule}</span>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Band 2, Row 2 (Optional): Official EU E-Label Nutrition & Ingredients Card */}
        {hasELabel && eLabel && (
          <div className="mt-6 rounded-2xl bg-white border border-[#5E1724]/10 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#190D10] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#785719] shrink-0" />
                <span>
                  {lang === "nl"
                    ? "Voedingswaarden & Ingrediënten (EU)"
                    : lang === "en"
                      ? "Nutrition & Ingredients (EU E-Label)"
                      : lang === "de"
                        ? "Nährwerte & Zutaten (EU E-Label)"
                        : "Valeurs nutritionnelles & Ingrédients (UE)"}
                </span>
              </h3>
              {eLabel.organic && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#176B4A]/10 text-[#176B4A] text-[11px] font-bold">
                  <Leaf className="w-3 h-3" />
                  <span>
                    {lang === "nl"
                      ? "Biologisch"
                      : lang === "en"
                        ? "Organic"
                        : "Bio"}
                  </span>
                </span>
              )}
            </div>

            <div
              className={
                hasELabelNutrition && hasELabelDetails
                  ? "grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
                  : "space-y-4"
              }
            >
              {hasELabelNutrition && (
                <div className={hasELabelDetails ? "lg:col-span-6" : ""}>
                  <div className="rounded-xl border border-[#5E1724]/12 overflow-hidden text-xs sm:text-sm">
                    <div className="bg-[#FAF6F0] px-3.5 py-2 flex items-center justify-between font-bold text-[#5E1724] border-b border-[#5E1724]/10">
                      <span>
                        {lang === "nl"
                          ? "Voedingsdeclaratie"
                          : lang === "en"
                            ? "Nutrition declaration"
                            : lang === "de"
                              ? "Nährwertdeklaration"
                              : "Déclaration nutritionnelle"}
                      </span>
                      <span className="font-mono text-xs">
                        {lang === "nl"
                          ? "Per 100 ml"
                          : lang === "en"
                            ? "Per 100 ml"
                            : lang === "de"
                              ? "Je 100 ml"
                              : "Pour 100 ml"}
                      </span>
                    </div>
                    <div className="divide-y divide-[#5E1724]/8 bg-white px-3.5">
                      <div className="py-2 flex justify-between gap-4">
                        <span className="text-[#3D3134]">
                          {lang === "nl"
                            ? "Energie"
                            : lang === "en"
                              ? "Energy"
                              : lang === "de"
                                ? "Energie"
                                : "Énergie"}
                        </span>
                        <span className="font-mono font-bold text-[#190D10]">
                          {eLabel.energyKjPer100ml} kJ / {eLabel.energyKcalPer100ml} kcal
                        </span>
                      </div>
                      {eLabel.fatPer100ml !== undefined && (
                        <div className="py-2 flex justify-between gap-4">
                          <span className="text-[#3D3134]">
                            {lang === "nl"
                              ? "Vetten (waarvan verzadigd)"
                              : lang === "en"
                                ? "Fat (of which saturates)"
                                : lang === "de"
                                  ? "Fett (davon gesättigt)"
                                  : "Matières grasses (dont saturées)"}
                          </span>
                          <span className="font-mono font-semibold text-[#190D10]">
                            {eLabel.fatPer100ml} ({eLabel.saturatedFatPer100ml || "0 g"})
                          </span>
                        </div>
                      )}
                      {eLabel.carbsPer100ml !== undefined && (
                        <div className="py-2 flex justify-between gap-4">
                          <span className="text-[#3D3134]">
                            {lang === "nl"
                              ? "Koolhydraten (waarvan suikers)"
                              : lang === "en"
                                ? "Carbohydrates (of which sugars)"
                                : lang === "de"
                                  ? "Kohlenhydrate (davon Zucker)"
                                  : "Glucides (dont sucres)"}
                          </span>
                          <span className="font-mono font-semibold text-[#190D10]">
                            {eLabel.carbsPer100ml} ({eLabel.sugarsPer100ml || "0 g"})
                          </span>
                        </div>
                      )}
                      {eLabel.proteinPer100ml !== undefined && (
                        <div className="py-2 flex justify-between gap-4">
                          <span className="text-[#3D3134]">
                            {lang === "nl"
                              ? "Eiwitten"
                              : lang === "en"
                                ? "Protein"
                                : lang === "de"
                                  ? "Eiweiß"
                                  : "Protéines"}
                          </span>
                          <span className="font-mono font-semibold text-[#190D10]">
                            {eLabel.proteinPer100ml}
                          </span>
                        </div>
                      )}
                      {eLabel.saltPer100ml !== undefined && (
                        <div className="py-2 flex justify-between gap-4">
                          <span className="text-[#3D3134]">
                            {lang === "nl"
                              ? "Zout"
                              : lang === "en"
                                ? "Salt"
                                : lang === "de"
                                  ? "Salz"
                                  : "Sel"}
                          </span>
                          <span className="font-mono font-semibold text-[#190D10]">
                            {eLabel.saltPer100ml}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {hasELabelDetails && (
                <div className={hasELabelNutrition ? "lg:col-span-6 space-y-3.5" : "space-y-3.5"}>
                  {eLabel.productionNotes?.[lang] && (
                    <p className="text-xs sm:text-sm text-[#2D2225] leading-relaxed bg-[#FAF6F0] rounded-xl p-3.5 border border-[#5E1724]/10">
                      {eLabel.productionNotes[lang]}
                    </p>
                  )}

                  {eLabel.ingredients?.[lang] && (
                    <div className="rounded-xl bg-[#FAF6F0]/75 border border-[#5E1724]/10 p-3.5 text-xs sm:text-sm text-[#2D2225] leading-relaxed">
                      <span className="font-bold text-[#5E1724]">
                        {lang === "nl"
                          ? "Ingrediënten: "
                          : lang === "en"
                            ? "Ingredients: "
                            : lang === "de"
                              ? "Zutaten: "
                              : "Ingrédients : "}
                      </span>
                      <span>{eLabel.ingredients[lang]}</span>
                    </div>
                  )}

                  {(eLabel.bottledBy || eLabel.ean || eLabel.eLabelUrl || eLabel.techSheetUrl) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#5B4D50]">
                      <span>
                        {[eLabel.bottledBy, eLabel.ean ? `EAN ${eLabel.ean}` : ""]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        {eLabel.eLabelUrl && (
                          <a
                            href={eLabel.eLabelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-[#5E1724] hover:underline"
                          >
                            <span>
                              {lang === "nl"
                                ? "Officiële QR e-label"
                                : lang === "en"
                                  ? "Official E-Label"
                                  : lang === "de"
                                    ? "Offizielles E-Label"
                                    : "E-label officiel"}
                            </span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {eLabel.techSheetUrl && (
                          <a
                            href={eLabel.techSheetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-[#5E1724] hover:underline"
                          >
                            <span>PDF</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Band 2, Row 3: Terroir Guide CTA & Dynamic Logistics Strip (height-matched) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {regionSlug && (
            <Link
              href={`/vins/${regionSlug}`}
              className="lg:col-span-5 group flex items-center justify-between gap-3 rounded-2xl bg-white hover:bg-[#FAF6F0] border border-[#5E1724]/12 hover:border-[#5E1724]/35 px-5 py-4 transition-colors no-underline"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#5E1724]/8 text-[#5E1724] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#785719]">
                    {lang === "nl"
                      ? "Terroir & appellatie"
                      : lang === "en"
                        ? "Terroir & appellation"
                        : lang === "de"
                          ? "Terroir & Appellation"
                          : "Terroir & appellation"}
                  </p>
                  <p className="text-sm font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors truncate">
                    {lang === "nl"
                      ? `Ontdek de terroirgids ${region}`
                      : lang === "en"
                        ? `Explore the ${region} Terroir Guide`
                        : lang === "de"
                          ? `Terroir-Guide ${region} entdecken`
                          : `Découvrir le Guide ${region}`}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#5E1724] shrink-0 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}

          <div
            className={`${
              regionSlug ? "lg:col-span-7" : "lg:col-span-12"
            } rounded-2xl bg-white border border-[#5E1724]/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#3D3134]`}
          >
            <div className="flex items-center gap-2.5">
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
                {conciergeCity}
              </span>
            </div>
            <div className="flex items-start sm:items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                {(() => {
                  const euRates = COUNTRY_OPTIONS.filter((o) => !o.freeShippingEligible).map(
                    (o) => shippingConfig.shippingRatesEur[o.code] ?? o.rate
                  );
                  const euMin = Math.min(...euRates);
                  const euMax = Math.max(...euRates);
                  return (
                    <>
                      <strong className="text-[#190D10]">
                        {lang === "fr" ? "DPD Europe :" : "DPD Europe:"}
                      </strong>{" "}
                      BE €{shippingConfig.shippingRatesEur.BE} · NL/LU/DE €{shippingConfig.shippingRatesEur.NL} · FR €{shippingConfig.shippingRatesEur.FR} · EU €{euMin}–€{euMax}{" "}
                      <span className="text-[#66585B]">
                        ·{" "}
                        {shippingConfig.freeShippingEnabled &&
                        shippingConfig.freeShippingThresholdEur > 0
                          ? lang === "nl"
                            ? `Gratis vanaf €${shippingConfig.freeShippingThresholdEur} (BE/NL/LU/DE/FR)`
                            : lang === "en"
                              ? `Free ≥ €${shippingConfig.freeShippingThresholdEur} (BE/NL/LU/DE/FR)`
                              : lang === "de"
                                ? `Gratis ab €${shippingConfig.freeShippingThresholdEur} (BE/NL/LU/DE/FR)`
                                : `Gratuit dès €${shippingConfig.freeShippingThresholdEur} (BE/NL/LU/DE/FR)`
                          : lang === "nl"
                            ? "Breukvrije verpakking"
                            : lang === "en"
                              ? "Break-proof packaging"
                              : lang === "de"
                                ? "Bruchsichere Verpackung"
                                : "Emballage anti-casse"}
                      </span>
                    </>
                  );
                })()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tap-to-Zoom Bottle Photo Lightbox */}
      {lightboxOpen && activeRealImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[200] bg-[#140609]/92 flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white text-[#190D10] flex items-center justify-center shadow-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl h-[75vh] rounded-2xl overflow-hidden bg-[#ECE6DD]"
          >
            <Image
              src={activeRealImage}
              alt={String(name)}
              fill
              priority
              loading="eager"
              decoding="sync"
              sizes="(max-width: 768px) 100vw, 672px"
              className="object-contain"
            />
            {realImages.slice(1).map((preImg) => (
              <link key={preImg} rel="preload" as="image" href={preImg} />
            ))}
          </div>

          {realImages.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 inline-flex items-center p-1 rounded-full bg-white/95 border border-[#5E1724]/15 shadow-lg"
            >
              {realImages.map((imgSrc, idx) => {
                const isBackView = idx === 1;
                const viewLabel = isBackView
                  ? lang === "nl"
                    ? "Achteretiket"
                    : lang === "en"
                      ? "Back label"
                      : lang === "de"
                        ? "Rücketikett"
                        : "Contre-étiquette"
                  : lang === "nl"
                    ? "Fles"
                    : lang === "en"
                      ? "Bottle"
                      : lang === "de"
                        ? "Flasche"
                        : "Bouteille";
                const selected = safeRealImgIndex === idx;
                return (
                  <button
                    key={imgSrc}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      selected ? "bg-[#5E1724] text-white" : "text-[#3D3134]"
                    }`}
                  >
                    {viewLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Mobile Sticky Conversion Bar (only when main CTA & footer are out of view) */}
      {showStickyBar && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-[#5E1724]/15 px-4 py-3 shadow-[0_-10px_30px_rgba(20,6,9,0.12)] flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="font-mono text-base font-black text-[#5E1724] leading-none">
              {formatRawPrice(unitPrice * displayQty)}
            </p>
            <p className="text-xs font-bold text-[#3D3134] mt-0.5">
              {displayQty} {bottleShort} · {vatMode === "incl" ? vatInclShort : vatExclShort}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {qtyInCart > 0 && (
              <Link
                href="/checkout"
                className="h-11 px-3.5 rounded-xl border border-[#5E1724]/25 bg-[#FAF6F0] text-[#5E1724] flex items-center justify-center gap-1 text-xs font-extrabold uppercase tracking-wider no-underline"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
            <button
              type="button"
              onClick={handleAddToCellar}
              disabled={isAddDisabled}
              className={`h-11 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold ${isAddDisabled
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
