"use client";

import {
  ShoppingBag,
  Wine,
  Minus,
  Plus,
  X,
  Trash2,
  ArrowRight,
  Truck,
  Package,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { formatRawPrice } from "@/utils/currency";
import { computeCouponEffect, getProductPrice, getExclVatPrice } from "@/utils/pricing";
import { CouponInput } from "@/components/cart/CouponInput";
import { Link, useRouter } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WeVinoPaymentBadges } from "@/components/ui/WeVinoPaymentBadges";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";
import type { WineColor } from "@/lib/data/wines";
import { isRealWineImage } from "@/lib/data/wine-media";

const DPD_MAX_KG = 20;
const BOTTLE_KG = 1.35;

export function CartSheet() {
  const {
    items,
    appliedCoupon,
    isCartOpen,
    setCartOpen,
    removeItem,
    updateQuantity,
  } = useCartStore();
  const { vatMode, setVatMode, shippingConfig, businessConfig } = useWeVinoStore();
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const router = useRouter();
  const beDpdParcelEur = shippingConfig.shippingRatesEur?.BE ?? 12;

  const subtotalIncl =
    items.reduce(
      (sum, item) =>
        sum +
        Math.round(getProductPrice(item.price, "EUR") * item.quantity * 100),
      0
    ) / 100;
  const subtotalExcl =
    items.reduce(
      (sum, item) =>
        sum +
        Math.round(
          getExclVatPrice(
            getProductPrice(item.price, "EUR"),
            item.metadata?.price_excl_vat
          ) *
            item.quantity *
            100
        ),
      0
    ) / 100;
  const displaySubtotal = vatMode === "incl" ? subtotalIncl : subtotalExcl;
  const vatLabel =
    vatMode === "incl"
      ? lang === "nl"
        ? "Incl. btw"
        : lang === "en"
          ? "Incl. VAT"
          : lang === "de"
            ? "MwSt. inkl."
            : "TVAC"
      : lang === "nl"
        ? "Excl. btw"
        : lang === "en"
          ? "Excl. VAT"
          : lang === "de"
            ? "Exkl. MwSt."
            : "HTVA";
  const totalBottles = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalKg = items.reduce(
    (sum, item) => sum + (item.weight || BOTTLE_KG) * item.quantity,
    0
  );
  const parcelCount = Math.max(1, Math.ceil(totalKg / DPD_MAX_KG));
  const isOver20Kg = totalKg > DPD_MAX_KG;
  const beShippingTotal = parcelCount * beDpdParcelEur;
  const beShippingPerBottle =
    totalBottles > 0 ? beShippingTotal / totalBottles : beDpdParcelEur;
  const remainingBottles = Math.max(
    0,
    Math.floor((DPD_MAX_KG - totalKg) / BOTTLE_KG)
  );
  const weightPct = Math.min(100, (totalKg / DPD_MAX_KG) * 100);

  const labels = {
    fr: {
      title: "Mon Panier",
      emptyTitle: "Votre panier est vide",
      emptyDesc:
        "Explorez nos 95+ cuvées en stock : Bordeaux Classés, Meursault 1er Cru, Barolo et pépites de terroir.",
      explore: "Découvrir la carte des vins",
      subtotal: "Sous-total vins",
      shippingHint: "Livraison DPD Europe (22 pays UE, ≤ 20 kg) ou retrait gratuit à Liedekerke choisi à l'étape suivante.",
      checkoutBtn: "Finaliser la commande",
    },
    nl: {
      title: "Mijn Winkelmand",
      emptyTitle: "Uw winkelmand is leeg",
      emptyDesc:
        "Ontdek 95+ exclusieve wijnen uit Bordeaux, Bourgogne, Italië en Spanje.",
      explore: "Bekijk de wijnlijst",
      subtotal: "Subtotaal wijnen",
      shippingHint: "DPD-levering in Europa (22 EU-landen, ≤ 20 kg) of gratis afhaling in Liedekerke kiest u in de volgende stap.",
      checkoutBtn: "Naar afrekenen",
    },
    en: {
      title: "Shopping Bag",
      emptyTitle: "Your bag is empty",
      emptyDesc:
        "Explore 95+ curated Grand Crus, Burgundy, Bordeaux and cellar allocations.",
      explore: "Explore the wine list",
      subtotal: "Wines subtotal",
      shippingHint: "DPD European delivery (22 EU countries, ≤ 20 kg) or free Liedekerke pickup selected in the next step.",
      checkoutBtn: "Proceed to checkout",
    },
    de: {
      title: "Warenkorb",
      emptyTitle: "Ihr Warenkorb ist leer",
      emptyDesc:
        "Entdecken Sie über 95 erlesene Grands Crus aus Bordeaux, Burgund, Italien und Spanien.",
      explore: "Weinkarte entdecken",
      subtotal: "Zwischensumme Weine",
      shippingHint:
        "DPD-Europaversand (22 EU-Länder, ≤ 20 kg) oder kostenlose Abholung in Liedekerke wählen Sie im nächsten Schritt.",
      checkoutBtn: "Zur Kasse",
    },
  }[lang];

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="h-[100dvh] w-full max-w-[100vw] sm:max-w-[440px] bg-[#FAF6F0] text-[#190D10] p-0 flex flex-col border-l border-[#5E1724]/15 shadow-2xl overflow-hidden [&>button]:hidden">
        {/* Header */}
        <div className="shrink-0 px-5 sm:px-6 pt-5 pb-4 border-b border-[#5E1724]/10 bg-white/95 backdrop-blur-md space-y-3">
          <div className="flex justify-between items-center gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#5E1724] flex items-center justify-center shrink-0 shadow-xs">
                <ShoppingBag className="w-4 h-4 text-[#DFC078]" />
              </div>
              <h2 className="font-editorial text-2xl font-bold text-[#190D10] leading-none whitespace-nowrap">
                {labels.title}
              </h2>
            </div>

            <button
              onClick={() => setCartOpen(false)}
              className="w-10 h-10 flex items-center justify-center text-[#190D10] hover:text-[#5E1724] transition-colors bg-[#EFE6D8] hover:bg-[#E6DDD0] rounded-full cursor-pointer shrink-0"
              aria-label={
                lang === "nl"
                  ? "Sluiten"
                  : lang === "en"
                    ? "Close"
                    : lang === "de"
                      ? "Schließen"
                      : "Fermer"
              }
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#5E1724]/8">
            <span className="text-xs font-bold text-[#5E1724] whitespace-nowrap">
              {totalBottles}{" "}
              {lang === "nl"
                ? totalBottles === 1
                  ? "fles"
                  : "flessen"
                : lang === "en"
                  ? totalBottles === 1
                    ? "bottle"
                    : "bottles"
                  : lang === "de"
                    ? totalBottles === 1
                      ? "Flasche"
                      : "Flaschen"
                    : totalBottles === 1
                      ? "bouteille"
                      : "bouteilles"}{" "}
              · <span className="font-mono">{totalKg.toFixed(1)} kg</span>
            </span>

            <div
              role="group"
              aria-label={
                lang === "de"
                  ? "MwSt.-Modus"
                  : lang === "nl"
                    ? "Btw-weergave"
                    : lang === "fr"
                      ? "Mode TVA"
                      : "VAT mode"
              }
              className="flex items-center bg-[#EFE6D8] border border-[#5E1724]/15 rounded-full p-0.5 shrink-0"
            >
              {(
                [
                  {
                    mode: "incl",
                    label:
                      lang === "nl"
                        ? "Incl. btw"
                        : lang === "en"
                          ? "Incl. VAT"
                          : lang === "de"
                            ? "MwSt. inkl."
                            : "TVAC",
                  },
                  {
                    mode: "excl",
                    label:
                      lang === "nl"
                        ? "Excl. btw"
                        : lang === "en"
                          ? "Excl. VAT"
                          : lang === "de"
                            ? "Exkl. MwSt."
                            : "HTVA",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.mode}
                  type="button"
                  aria-pressed={vatMode === opt.mode}
                  onClick={() => setVatMode(opt.mode)}
                  className={`min-h-[34px] px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${vatMode === opt.mode
                      ? "bg-[#5E1724] text-white"
                      : "text-[#2D2225] hover:text-[#5E1724]"
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cart Items */}
        {items.length > 0 ? (
          <>
            <ScrollArea className="flex-1 min-h-0">
              {/* DPD 20 kg Progress Bar */}
              <div className="px-5 sm:px-6 pt-3.5 pb-1">
                <div
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    isOver20Kg
                      ? "bg-[#FDF6EC] border-[#C8A253]/60"
                      : "bg-white border-[#5E1724]/12"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5 text-[#5E1724]">
                      <Package className="w-3.5 h-3.5 text-[#785719]" />
                      {isOver20Kg
                        ? lang === "nl"
                          ? `${parcelCount} DPD-pakketten`
                          : lang === "en"
                          ? `${parcelCount} DPD parcels`
                          : lang === "de"
                          ? `${parcelCount} DPD-Pakete`
                          : `${parcelCount} colis DPD`
                        : lang === "nl"
                        ? "DPD Pakket · Tot 20 kg"
                        : lang === "en"
                        ? "DPD Parcel · Up to 20 kg"
                        : lang === "de"
                        ? "DPD-Paket · Bis zu 20 kg"
                        : "Colis DPD · Jusqu'à 20 kg"}
                    </span>
                    <span className="font-mono text-[#190D10]">
                      {totalKg.toFixed(1)} / {parcelCount * DPD_MAX_KG} kg
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EFE6D8] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isOver20Kg
                          ? "bg-gradient-to-r from-[#C8A253] to-[#5E1724]"
                          : "bg-gradient-to-r from-[#5E1724] to-[#C8A253]"
                      }`}
                      style={{ width: `${isOver20Kg ? 100 : weightPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#3D3134] font-medium">
                    {isOver20Kg
                      ? lang === "nl"
                        ? "Boven 20 kg op aanvraag: gebruik het contactformulier voor een verzendofferte (of kies gratis afhaling in Liedekerke)."
                        : lang === "en"
                        ? "Over 20 kg on request: use our contact form for a tailored shipping quote (or choose free pickup in Liedekerke)."
                        : lang === "de"
                        ? "Über 20 kg auf Anfrage: nutzen Sie unser Kontaktformular für ein Versandangebot (oder kostenlose Abholung in Liedekerke)."
                        : "Plus de 20 kg sur demande : passez par notre formulaire de contact pour un devis transport (ou retrait gratuit à Liedekerke)."
                      : remainingBottles > 0
                      ? lang === "nl"
                        ? `Nog ${remainingBottles} flessen passen in hetzelfde pakket zonder extra verzendkosten.`
                        : lang === "en"
                        ? `${remainingBottles} more bottles fit in the same parcel at no extra shipping cost.`
                        : lang === "de"
                        ? `Noch ${remainingBottles} ${remainingBottles === 1 ? "Flasche passt" : "Flaschen passen"} ohne Aufpreis in dasselbe Paket.`
                        : `Encore ${remainingBottles} bouteilles incluses dans le même colis au même tarif.`
                      : lang === "nl"
                      ? "Pakket van 20 kg optimaal benut."
                      : lang === "en"
                      ? "20 kg parcel capacity reached."
                      : lang === "de"
                      ? "Paketkapazität von 20 kg optimal ausgelastet."
                      : "Capacité optimale de 20 kg atteinte."}
                  </p>
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#5E1724]/10 text-[11px] font-semibold text-[#5E1724]">
                    <span>
                      {lang === "nl"
                        ? `DPD België (€${beDpdParcelEur}/pakket) · EU-levering`
                        : lang === "en"
                        ? `DPD Belgium (€${beDpdParcelEur}/parcel) · EU delivery`
                        : lang === "de"
                        ? `DPD Belgien (€${beDpdParcelEur}/Paket) · EU-Versand`
                        : `DPD Belgique (€${beDpdParcelEur}/colis) · Livraison UE`}
                    </span>
                    <span className="font-mono font-bold">
                      {formatRawPrice(beShippingPerBottle)} /{" "}
                      {lang === "nl" ? "fl." : lang === "de" ? "Fl." : "btl"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col px-5 sm:px-6 py-2 divide-y divide-[#5E1724]/10">
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const name =
                      typeof item.name === "object" && item.name !== null
                        ? item.name[lang] || item.name.fr || item.name.ro || ""
                        : item.name;
                    const unitIncl = getProductPrice(item.price, "EUR");
                    const unitDisplay =
                      vatMode === "incl"
                        ? unitIncl
                        : getExclVatPrice(unitIncl, item.metadata?.price_excl_vat);
                    const meta = item.metadata || {};
                    const maxStock =
                      typeof item.stock_quantity === "number" &&
                      item.stock_quantity >= 0
                        ? item.stock_quantity
                        : Infinity;
                    const atStockLimit = item.quantity >= maxStock;
                    const variantName = item.selectedVariant?.name;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                        className="flex gap-3.5 py-4"
                      >
                        <div className="relative w-[60px] h-20 rounded-xl bg-[#ECE6DD] border border-[#5E1724]/10 flex items-center justify-center shrink-0 overflow-hidden">
                          {isRealWineImage(item.image) ? (
                            <Image
                              src={item.image}
                              alt={String(name)}
                              fill
                              sizes="80px"
                              className="object-cover object-center"
                            />
                          ) : (
                            <div className="w-full h-full p-1">
                              <WineBottleVisual
                                name={String(name)}
                                region={meta.region || "Bordeaux"}
                                appellation={meta.appellation || ""}
                                vintage={meta.vintage || 2020}
                                color={(meta.color as WineColor) || "rouge"}
                                compact
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <Link
                                href={`/product/${item.slug}`}
                                onClick={() => setCartOpen(false)}
                                className="text-sm font-bold text-[#190D10] hover:text-[#5E1724] line-clamp-2 leading-snug"
                              >
                                {name}
                              </Link>
                              <p className="text-xs font-medium text-[#3D3134] mt-0.5">
                                {meta.appellation || item.category} ·{" "}
                                {meta.format || "75 cl"}
                              </p>
                            </div>
                            <button
                              onClick={() => removeItem(item.id, variantName)}
                              className="text-[#4A3D40] hover:text-red-700 p-2 cursor-pointer"
                              aria-label={
                                lang === "nl"
                                  ? "Verwijderen"
                                  : lang === "en"
                                    ? "Remove"
                                    : lang === "de"
                                      ? "Entfernen"
                                      : "Supprimer"
                              }
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-2.5">
                            <div className="flex flex-col gap-1">
                              <div className="inline-flex items-center border border-[#5E1724]/20 rounded-xl bg-white">
                                <button
                                  type="button"
                                  onClick={() =>
                                    item.quantity > 1
                                      ? updateQuantity(
                                          item.id,
                                          item.quantity - 1,
                                          variantName
                                        )
                                      : removeItem(item.id, variantName)
                                  }
                                  aria-label={
                                    lang === "nl"
                                      ? "Verminder aantal"
                                      : lang === "en"
                                        ? "Decrease quantity"
                                        : lang === "de"
                                          ? "Menge verringern"
                                          : "Diminuer la quantité"
                                  }
                                  className="w-9 h-9 flex items-center justify-center text-[#5E1724] hover:bg-[#5E1724]/5 cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-8 text-center text-sm font-mono font-bold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={atStockLimit}
                                  aria-disabled={atStockLimit}
                                  aria-label={
                                    lang === "nl"
                                      ? "Verhoog aantal"
                                      : lang === "en"
                                        ? "Increase quantity"
                                        : lang === "de"
                                          ? "Menge erhöhen"
                                          : "Augmenter la quantité"
                                  }
                                  onClick={() => {
                                    if (!atStockLimit) {
                                      updateQuantity(
                                        item.id,
                                        item.quantity + 1,
                                        variantName
                                      );
                                    }
                                  }}
                                  className="w-9 h-9 flex items-center justify-center text-[#5E1724] hover:bg-[#5E1724]/5 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {atStockLimit && Number.isFinite(maxStock) && (
                                <span className="text-[10px] font-semibold text-[#5E1724]">
                                  {lang === "nl"
                                    ? `Max. voorraad: ${maxStock}`
                                    : lang === "en"
                                      ? `Max stock: ${maxStock}`
                                      : lang === "de"
                                        ? `Max. Bestand: ${maxStock}`
                                        : `Stock max : ${maxStock}`}
                                </span>
                              )}
                            </div>

                            <div className="text-right">
                              <span className="text-sm font-mono font-black text-[#5E1724]">
                                {formatRawPrice(unitDisplay * item.quantity)}
                              </span>
                              <span className="block text-[11px] font-semibold text-[#3D3134] uppercase">
                                {vatLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </ScrollArea>

            {/* Footer Totals + Coupon Input + Clean Next Step CTA */}
            <div className="shrink-0 p-5 sm:p-6 border-t border-[#5E1724]/10 bg-white space-y-3">
              <CouponInput variant="compact" />

              {(() => {
                const couponEffect = computeCouponEffect({
                  coupon: appliedCoupon,
                  subtotalInclEur: subtotalIncl,
                  vatRatePercent: businessConfig.vatRatePercent || 21,
                });
                const discountDisplay =
                  vatMode === "excl"
                    ? couponEffect.discountExclEur
                    : couponEffect.discountInclEur;
                const netSubtotalDisplay = Math.max(
                  0,
                  Number((displaySubtotal - discountDisplay).toFixed(2))
                );
                const hasActivePromo =
                  couponEffect.eligible &&
                  (couponEffect.discountInclEur > 0 || couponEffect.freeShipping);

                return (
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-baseline">
                      <span className="font-editorial text-xl font-bold text-[#190D10]">
                        {labels.subtotal} ({vatLabel})
                      </span>
                      <span
                        className={`font-mono font-black ${
                          couponEffect.discountInclEur > 0
                            ? "text-base text-[#5B4D50] line-through"
                            : "text-xl text-[#5E1724]"
                        }`}
                      >
                        {formatRawPrice(displaySubtotal)}
                      </span>
                    </div>

                    {hasActivePromo && appliedCoupon && (
                      <>
                        <div className="flex justify-between items-center text-xs font-bold text-[#176B4A]">
                          <span>
                            {lang === "nl"
                              ? `Korting (${appliedCoupon.code})`
                              : lang === "en"
                              ? `Discount (${appliedCoupon.code})`
                              : lang === "de"
                              ? `Rabatt (${appliedCoupon.code})`
                              : `Remise (${appliedCoupon.code})`}
                          </span>
                          <span className="font-mono">
                            {couponEffect.freeShipping
                              ? lang === "nl"
                                ? "Gratis DPD"
                                : lang === "en"
                                ? "Free DPD"
                                : lang === "de"
                                ? "Gratis DPD"
                                : "DPD offert"
                              : `-${formatRawPrice(discountDisplay)}`}
                          </span>
                        </div>
                        {couponEffect.discountInclEur > 0 && (
                          <div className="flex justify-between items-baseline pt-1 border-t border-[#5E1724]/10">
                            <span className="text-sm font-bold text-[#190D10]">
                              {lang === "nl"
                                ? `Netto (${vatLabel})`
                                : lang === "en"
                                ? `Net total (${vatLabel})`
                                : lang === "de"
                                ? `Netto (${vatLabel})`
                                : `Total net (${vatLabel})`}
                            </span>
                            <span className="font-mono text-xl font-black text-[#5E1724]">
                              {formatRawPrice(netSubtotalDisplay)}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}

              <p className="text-xs text-[#5B4D50] font-medium flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
                <span>{labels.shippingHint}</span>
              </p>

              {isOver20Kg ? (
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      router.push(
                        `/contact?subject=shipping_quote&kg=${totalKg.toFixed(1)}&bottles=${totalBottles}`
                      );
                    }}
                    className="w-full h-12 px-4 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <span>
                      {lang === "nl"
                        ? "Offerte aanvragen (> 20 kg)"
                        : lang === "en"
                        ? "Request shipping quote (> 20 kg)"
                        : lang === "de"
                        ? "Versandangebot anfragen (> 20 kg)"
                        : "Demander un devis (> 20 kg)"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      router.push("/checkout?receive=pickup");
                    }}
                    className="w-full py-2 text-xs font-semibold text-[#5E1724] hover:underline text-center cursor-pointer"
                  >
                    {lang === "nl"
                      ? "Of bestellen voor gratis afhaling in Liedekerke →"
                      : lang === "en"
                      ? "Or checkout for free Liedekerke pickup →"
                      : lang === "de"
                      ? "Oder zur kostenlosen Abholung in Liedekerke →"
                      : "Ou commander pour retrait gratuit à Liedekerke →"}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setCartOpen(false);
                    router.push("/checkout");
                  }}
                  className="w-full h-12 px-4 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] cursor-pointer"
                >
                  <span>{labels.checkoutBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <WeVinoPaymentBadges className="pt-0.5" />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#5E1724]/10 flex items-center justify-center mb-4">
              <Wine className="w-8 h-8 text-[#5E1724]" />
            </div>
            <h3 className="font-editorial text-2xl font-bold text-[#190D10] mb-2">
              {labels.emptyTitle}
            </h3>
            <p className="text-sm text-[#3D3134] leading-relaxed mb-6 max-w-xs">
              {labels.emptyDesc}
            </p>
            <Link
              href="/shop"
              onClick={() => setCartOpen(false)}
              className="px-6 py-3 rounded-full bg-[#5E1724] text-white text-xs font-black uppercase tracking-wider shadow-md hover:bg-[#3D0E17] transition-colors"
            >
              {labels.explore}
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
