"use client";

import { useMemo } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useCartStore } from "@/store/useCartStore";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { formatRawPrice } from "@/utils/currency";
import { getExclVatPrice, getProductPrice } from "@/utils/pricing";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";
import { ProductCard } from "@/components/product/ProductCard";
import { WEVINO_PRODUCTS, type WineColor } from "@/lib/data/wines";
import { calculateDpdShipping, calculateParcelSummary } from "@/utils/shipping";

export default function CartPage() {
  const { items, removeItem, updateQuantity } = useCartStore();
  const { lang: rawLang, vatMode, toggleVatMode, shippingConfig, shippingCountry } =
    useWeVinoStore();
  const lang = rawLang as "fr" | "nl" | "en" | "de";

  const { totalBottles, parcelCount } = calculateParcelSummary(items);

  const subtotalIncl =
    items.reduce(
      (sum, item) =>
        sum + Math.round(getProductPrice(item.price, "EUR") * item.quantity * 100),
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

  const { qualifiesFreeShipping, amountToFreeEur } = calculateDpdShipping({
    subtotalInclEur: subtotalIncl,
    receiveMethod: "delivery",
    country: shippingCountry,
    parcelCount,
    freeShippingEnabled: shippingConfig.freeShippingEnabled,
    freeShippingThresholdEur: shippingConfig.freeShippingThresholdEur,
    shippingRatesEur: shippingConfig.shippingRatesEur,
  });
  const freeThresholdActive =
    shippingConfig.freeShippingEnabled && shippingConfig.freeShippingThresholdEur > 0;
  const freeProgressPct = freeThresholdActive
    ? Math.min(100, (subtotalIncl / shippingConfig.freeShippingThresholdEur) * 100)
    : 0;
  const remainingDisplay =
    vatMode === "incl"
      ? amountToFreeEur
      : Number((amountToFreeEur / 1.21).toFixed(2));
  const vatShortLabel =
    vatMode === "incl"
      ? lang === "nl"
        ? "incl. btw"
        : lang === "en"
        ? "incl. VAT"
        : lang === "de"
        ? "inkl. MwSt."
        : "TVAC"
      : lang === "nl"
      ? "excl. btw"
      : lang === "en"
      ? "excl. VAT"
      : lang === "de"
      ? "exkl. MwSt."
      : "HTVA";
  const baseBeRateDisplay =
    vatMode === "incl"
      ? shippingConfig.shippingRatesEur.BE
      : Number((shippingConfig.shippingRatesEur.BE / 1.21).toFixed(2));

  const upsellWines = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.id));
    return WEVINO_PRODUCTS.filter(
      (p) => !inCartIds.has(p.id) && (p.stock_quantity ?? 0) > 0
    )
      .sort((a, b) => {
        const aFeat = a.metadata?.featured ? 1 : 0;
        const bFeat = b.metadata?.featured ? 1 : 0;
        if (aFeat !== bFeat) return bFeat - aFeat;
        return getProductPrice(a.price, "EUR") - getProductPrice(b.price, "EUR");
      })
      .slice(0, 4);
  }, [items]);

  const copy = {
    title:
      lang === "nl"
        ? "Uw Winkelmand"
        : lang === "en"
        ? "Your Cart"
        : lang === "de"
        ? "Ihr Warenkorb"
        : "Votre Panier",
    continueShopping:
      lang === "nl"
        ? "Verder winkelen"
        : lang === "en"
        ? "Continue shopping"
        : lang === "de"
        ? "Weiter einkaufen"
        : "Continuer vos achats",
    emptyTitle:
      lang === "nl"
        ? "Uw winkelmand is momenteel leeg"
        : lang === "en"
        ? "Your cart is currently empty"
        : lang === "de"
        ? "Ihr Warenkorb ist noch leer"
        : "Votre panier est actuellement vide",
    emptyBody:
      lang === "nl"
        ? "Ontdek onze selectie Grands Crus en terroirwijnen op voorraad in Liedekerke."
        : lang === "en"
        ? "Explore our curated selection of Grands Crus and terroir wines in stock in Liedekerke."
        : lang === "de"
        ? "Entdecken Sie unsere kuratierten Grands Crus und Terroir-Weine ab Keller Liedekerke."
        : "Découvrez notre sélection de Grands Crus et vins de terroir en stock à Liedekerke.",
    exploreCellar:
      lang === "nl"
        ? "Bekijk de kelder"
        : lang === "en"
        ? "Explore the cellar"
        : lang === "de"
        ? "Keller entdecken"
        : "Explorer la cave",
    inStock:
      lang === "nl"
        ? "Op voorraad"
        : lang === "en"
        ? "In stock"
        : lang === "de"
        ? "Auf Lager"
        : "En stock",
    summaryTitle:
      lang === "nl"
        ? "Overzicht"
        : lang === "en"
        ? "Summary"
        : lang === "de"
        ? "Zusammenfassung"
        : "Récapitulatif",
    subtotal:
      lang === "nl"
        ? "Subtotaal"
        : lang === "en"
        ? "Subtotal"
        : lang === "de"
        ? "Zwischensumme"
        : "Sous-total",
    termsPrefix:
      lang === "nl"
        ? "Informatie over onze"
        : lang === "en"
        ? "Information on our"
        : lang === "de"
        ? "Informationen zu unseren"
        : "Informations sur nos",
    termsLink:
      lang === "nl"
        ? "Algemene Verkoopsvoorwaarden"
        : lang === "en"
        ? "Terms & Conditions"
        : lang === "de"
        ? "Allgemeinen Geschäftsbedingungen"
        : "Conditions Générales de Vente",
    checkout:
      lang === "nl"
        ? "Verder naar afrekenen"
        : lang === "en"
        ? "Proceed to checkout"
        : lang === "de"
        ? "Weiter zur Kasse"
        : "Passer à la caisse",
    upsellTitle:
      lang === "nl"
        ? "Om uw bestelling aan te vullen"
        : lang === "en"
        ? "Complete your selection"
        : lang === "de"
        ? "Passend zu Ihrer Auswahl"
        : "Pour compléter votre colis",
    vatToggle:
      vatMode === "incl"
        ? lang === "nl"
          ? "Excl. btw"
          : lang === "en"
          ? "Excl. VAT"
          : lang === "de"
          ? "Exkl. MwSt."
          : "HTVA"
        : lang === "nl"
        ? "Incl. 21% btw"
        : lang === "en"
        ? "Incl. 21% VAT"
        : lang === "de"
        ? "MwSt. inkl."
        : "TVAC 21%",
    vatLabel:
      vatMode === "incl"
        ? lang === "nl"
          ? "Incl. 21% btw"
          : lang === "en"
          ? "Incl. 21% VAT"
          : lang === "de"
          ? "Inkl. 21 % MwSt."
          : "TVAC 21%"
        : lang === "nl"
        ? "Excl. btw"
        : lang === "en"
        ? "Excl. VAT"
        : lang === "de"
        ? "Exkl. MwSt."
        : "HTVA",
  };

  return (
    <div className="w-full bg-[#FAF6F0] min-h-screen pt-4 sm:pt-8 pb-20">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        {/* Minimal Header: Back link top-left above title */}
        <div className="pb-4 border-b border-[#5E1724]/12 mb-6 space-y-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E1724] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{copy.continueShopping}</span>
          </Link>

          <div className="flex items-baseline gap-2.5">
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#190D10]">
              {copy.title}
            </h1>
            {totalBottles > 0 && (
              <span className="font-mono text-sm font-bold text-[#66585B]">
                ({totalBottles})
              </span>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl bg-white border border-[#5E1724]/10 p-8 sm:p-14 text-center max-w-xl mx-auto space-y-4">
            <ShoppingBag className="w-7 h-7 text-[#5E1724] mx-auto" />
            <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
              {copy.emptyTitle}
            </h2>
            <p className="text-sm text-[#3D3134] leading-relaxed">{copy.emptyBody}</p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-sm transition-colors"
            >
              {copy.exploreCellar}
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Clean Millesima-style 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left: Clean White Surface with Hairline Dividers */}
              <div className="lg:col-span-7 rounded-xl bg-white border border-[#5E1724]/10 divide-y divide-[#5E1724]/10 overflow-hidden">
                {items.map((item) => {
                  const meta = item.metadata || {};
                  const itemName =
                    typeof item.name === "object" && item.name !== null
                      ? item.name[lang] || item.name.fr || ""
                      : String(item.name || "");
                  const region = String(meta.region || item.category || "Bordeaux");
                  const appellation = String(meta.appellation || region);
                  const vintage = meta.vintage || "";
                  const color = (meta.color as WineColor) || "rouge";
                  const format = String(meta.format || "75 cl");
                  const inclPrice = getProductPrice(item.price, "EUR");
                  const exclPrice = getExclVatPrice(inclPrice, meta.price_excl_vat);
                  const unitDisplay = vatMode === "incl" ? inclPrice : exclPrice;
                  const maxStock =
                    typeof item.stock_quantity === "number" && item.stock_quantity > 0
                      ? item.stock_quantity
                      : 99;

                  return (
                    <div
                      key={`${item.id}-${item.selectedVariant?.name || ""}`}
                      className="p-4 sm:p-6 space-y-4"
                    >
                      <div className="flex gap-3.5 sm:gap-4 items-start">
                        <Link
                          href={`/product/${item.slug}`}
                          className="w-16 h-24 sm:w-20 sm:h-28 rounded-lg bg-[#FAF6F0] p-1.5 shrink-0 flex items-center justify-center overflow-hidden"
                        >
                          <WineBottleVisual
                            name={itemName}
                            region={region}
                            appellation={appellation}
                            vintage={vintage}
                            color={color}
                            format={format}
                            compact
                          />
                        </Link>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              className="font-editorial text-lg sm:text-xl font-bold text-[#190D10] hover:text-[#5E1724] leading-snug block"
                            >
                              {itemName}
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                removeItem(item.id, item.selectedVariant?.name)
                              }
                              aria-label="Remove"
                              className="w-10 h-10 -mt-1.5 -mr-1.5 rounded-lg text-[#66585B] hover:text-[#5E1724] hover:bg-[#FAF6F0] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="text-xs sm:text-sm text-[#66585B]">
                            {appellation} · {format}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-lg border border-[#5E1724]/20 bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              item.quantity <= 1
                                ? removeItem(item.id, item.selectedVariant?.name)
                                : updateQuantity(
                                    item.id,
                                    item.quantity - 1,
                                    item.selectedVariant?.name
                                  )
                            }
                            aria-label="Decrease"
                            className="w-10 h-10 flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 font-mono text-sm font-bold text-[#190D10] min-w-[2rem] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                Math.min(maxStock, item.quantity + 1),
                                item.selectedVariant?.name
                              )
                            }
                            disabled={item.quantity >= maxStock}
                            aria-label="Increase"
                            className="w-10 h-10 flex items-center justify-center text-[#190D10] hover:bg-[#FAF6F0] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-base sm:text-lg font-bold text-[#190D10] whitespace-nowrap">
                          {formatRawPrice(unitDisplay * item.quantity)}
                        </span>
                      </div>

                      <div className="pt-3 border-t border-[#5E1724]/8 flex items-center gap-2 text-xs font-medium text-[#176B4A]">
                        <span className="w-2 h-2 rounded-full bg-[#176B4A]" />
                        <span>{copy.inStock}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right: Clean Millesima-style Summary */}
              <div className="lg:col-span-5 lg:sticky lg:top-[110px]">
                <div className="rounded-xl bg-white border border-[#5E1724]/10 p-5 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                      {copy.summaryTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={toggleVatMode}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-lg border border-[#5E1724]/25 text-[#5E1724] hover:bg-[#5E1724] hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {copy.vatToggle}
                    </button>
                  </div>

                  <div className="pt-3 border-t border-[#5E1724]/10 flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold text-[#190D10]">
                      {copy.subtotal}{" "}
                      <span className="text-xs font-medium text-[#66585B]">
                        ({copy.vatLabel})
                      </span>
                    </span>
                    <span className="font-mono text-xl font-black text-[#190D10] whitespace-nowrap">
                      {formatRawPrice(displaySubtotal)}
                    </span>
                  </div>

                  {freeThresholdActive ? (
                    qualifiesFreeShipping ? (
                      <div className="rounded-lg bg-[#176B4A]/8 border border-[#176B4A]/20 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-[#176B4A] leading-relaxed">
                        <Check className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          {lang === "nl"
                            ? `Gratis DPD-levering (vanaf ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} incl. btw) of gratis afhaling in Liedekerke.`
                            : lang === "en"
                            ? `Free DPD delivery unlocked (orders from ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} incl. VAT) or free pickup in Liedekerke.`
                            : lang === "de"
                            ? `Gratis DPD-Versand aktiv (ab ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} inkl. MwSt.) oder kostenlose Abholung in Liedekerke.`
                            : `Livraison DPD offerte (dès ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} TVAC) ou retrait gratuit à Liedekerke.`}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="w-full h-1.5 rounded-full bg-[#EFE6D8] overflow-hidden">
                          <div
                            className="h-full bg-[#5E1724] transition-all duration-300"
                            style={{ width: `${freeProgressPct}%` }}
                          />
                        </div>
                        <p className="text-xs text-[#66585B] leading-relaxed">
                          {lang === "nl"
                            ? `Nog ${formatRawPrice(remainingDisplay)} (${vatShortLabel}) voor gratis DPD-levering vanaf ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} incl. btw · of gratis afhaling in Liedekerke.`
                            : lang === "en"
                            ? `${formatRawPrice(remainingDisplay)} (${vatShortLabel}) away from free DPD delivery over ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} incl. VAT · or free pickup in Liedekerke.`
                            : lang === "de"
                            ? `Noch ${formatRawPrice(remainingDisplay)} (${vatShortLabel}) bis Gratis-Versand ab ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} inkl. MwSt. · oder kostenlose Abholung in Liedekerke.`
                            : `Plus que ${formatRawPrice(remainingDisplay)} (${vatShortLabel}) pour la livraison DPD offerte dès ${formatRawPrice(shippingConfig.freeShippingThresholdEur)} TVAC · ou retrait gratuit à Liedekerke.`}
                        </p>
                      </div>
                    )
                  ) : (
                    <p className="text-xs text-[#66585B] leading-relaxed">
                      {lang === "nl"
                        ? `DPD-verzending (vanaf ${formatRawPrice(baseBeRateDisplay)}) of gratis afhaling in Liedekerke: te kiezen bij de volgende stap.`
                        : lang === "en"
                        ? `DPD shipping (from ${formatRawPrice(baseBeRateDisplay)}) or free pickup in Liedekerke: selectable at checkout.`
                        : lang === "de"
                        ? `DPD-Versand (ab ${formatRawPrice(baseBeRateDisplay)}) oder kostenlose Abholung in Liedekerke: im Checkout wählbar.`
                        : `Livraison DPD (dès ${formatRawPrice(baseBeRateDisplay)}) ou retrait gratuit à Liedekerke : au choix à l'étape suivante.`}
                    </p>
                  )}

                  <div className="rounded-lg bg-[#FAF6F0] px-4 py-3 text-center text-xs text-[#3D3134]">
                    {copy.termsPrefix}{" "}
                    <Link
                      href="/termeni-si-conditii"
                      className="underline font-semibold hover:text-[#5E1724]"
                    >
                      {copy.termsLink}
                    </Link>
                  </div>

                  <Link
                    href="/checkout"
                    className="w-full py-4 px-5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors no-underline"
                  >
                    <span>{copy.checkout}</span>
                    <ArrowRight className="w-4 h-4 text-[#DFC078]" />
                  </Link>
                </div>
              </div>
            </div>

            {/* 2x2 Upsell Grid with Bottle Visuals */}
            {upsellWines.length > 0 && (
              <section className="pt-8 border-t border-[#5E1724]/12 space-y-5">
                <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                  {copy.upsellTitle}
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
                  {upsellWines.map((u) => (
                    <ProductCard key={u.id} product={u} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
