"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import type { Product } from "@/lib/api";
import { useCartStore } from "@/store/useCartStore";
import { Link } from "@/i18n/routing";
import { ShoppingBag, Check } from "lucide-react";
import { formatRawPrice } from "@/utils/currency";
import { getProductPrice, getExclVatPrice } from "@/utils/pricing";
import { cn } from "@/lib/utils";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import { WineBottleVisual } from "./WineBottleVisual";
import type { WineColor } from "@/lib/data/wines";
import { isRealWineImage } from "@/lib/data/wine-media";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

const COLOR_DOT: Record<string, string> = {
  rouge: "bg-[#6E1324]",
  blanc: "bg-[#D4B46A]",
  bulles: "bg-[#E2C675]",
  liquoreux: "bg-[#C47B2B]",
};

const DE_CARD_CATALOG = {
  outOfStock: "Ausverkauft",
  addToCart: "In den Warenkorb",
  added: "Hinzugefügt",
  orderWhatsApp: "Beratung anfragen",
};

const DE_COLORS: Record<string, string> = {
  rouge: "Rotwein",
  blanc: "Weißwein",
  bulles: "Champagner & Schaumwein",
  liquoreux: "Süßwein / Sauternes",
  rose: "Rosé",
};

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { items, addItem } = useCartStore();
  const { vatMode } = useWeVinoStore();
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const copyMap = WEVINO_COPY as Record<string, (typeof WEVINO_COPY)["fr"]>;
  const localizedCopy = copyMap[lang];
  const t =
    localizedCopy?.catalog ?? (lang === "de" ? DE_CARD_CATALOG : WEVINO_COPY.fr.catalog);
  const colorLabels =
    localizedCopy?.colors ?? (lang === "de" ? DE_COLORS : WEVINO_COPY.fr.colors);

  const [cartStatus, setCartStatus] = useState<"idle" | "success">("idle");

  const meta = product.metadata || {};
  const name =
    typeof product.name === "object" && product.name !== null
      ? product.name[lang] || product.name.fr || product.name.ro || ""
      : product.name;

  const region = meta.region || product.category || "Bordeaux";
  const appellation = meta.appellation || region;
  const vintage = meta.vintage || "";
  const color = (meta.color as WineColor) || "rouge";
  const format = String(meta.format || "75 cl");
  const stock = product.stock_quantity ?? 0;

  const qtyInCart = items.find((i) => i.id === product.id)?.quantity ?? 0;
  const atLimit = stock > 0 && qtyInCart >= stock;
  const isUnavailable = stock <= 0 || atLimit;

  const inclVat = getProductPrice(product.price, "EUR");
  const exclVat = getExclVatPrice(inclVat, meta.price_excl_vat);
  const displayPrice = vatMode === "incl" ? inclVat : exclVat;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isUnavailable) return;
    addItem(product);
    setCartStatus("success");
    setTimeout(() => setCartStatus("idle"), 1300);
  };

  const mobileAddLabel =
    lang === "nl"
      ? "Bestel"
      : lang === "en"
        ? "Add"
        : lang === "de"
          ? "Bestellen"
          : "Ajouter";
  const maxDesktopLabel =
    lang === "nl"
      ? "Stock max"
      : lang === "en"
        ? "Max in bag"
        : lang === "de"
          ? "Max. Bestand"
          : "Stock max";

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

  const stockNote =
    stock <= 0
      ? t.outOfStock
      : stock === 1
        ? lang === "nl"
          ? "Laatste fles"
          : lang === "en"
            ? "Final bottle"
            : lang === "de"
              ? "Letzte Flasche"
              : "Dernier flacon"
        : `${stock} ${lang === "nl"
          ? "op stock"
          : lang === "en"
            ? "in stock"
            : lang === "de"
              ? "auf Lager"
              : "en cave"
        }`;

  return (
    <div className="group flex flex-col justify-between w-full h-full bg-white rounded-xl border border-[#5E1724]/10 hover:border-[#C8A253]/60 shadow-[0_6px_24px_-10px_rgba(20,6,9,0.08)] hover:shadow-[0_18px_40px_-14px_rgba(94,23,36,0.18)] transition-all duration-300 overflow-hidden">
      {/* Compact Bottle Stage so title, price and CTA stay visible above the fold on mobile */}
      <Link
        prefetch={false}
        href={`/product/${product.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden block bg-[#F5EFE6]"
      >
        {isRealWineImage(product.image) ? (
          <Image
            src={product.image}
            alt={`${String(name)}${appellation ? ` — ${appellation}` : ""}`}
            fill
            loading={priority ? "eager" : undefined}
            fetchPriority={priority ? "high" : undefined}
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-contain object-center p-1.5 transition-transform duration-500 group-hover:scale-[1.03]"
          />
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
      </Link>

      {/* Details Body */}
      <div className="flex flex-col flex-1 justify-between p-3 sm:p-4 gap-2.5 sm:gap-3">
        <div>
          <div className="flex items-center justify-between gap-1.5 mb-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#785719] truncate">
              <span
                className={cn("w-2 h-2 rounded-full shrink-0", COLOR_DOT[color] || "bg-[#5E1724]")}
                title={colorLabels[color]}
              />
              <span className="truncate">{region}</span>
            </span>
            {vintage && (
              <span className="font-mono text-[11px] font-bold text-[#5E1724] bg-[#5E1724]/8 px-1.5 py-0.5 rounded shrink-0">
                {vintage}
              </span>
            )}
          </div>

          <Link prefetch={false} href={`/product/${product.slug}`} className="block">
            <h3 className="font-editorial text-[16px] sm:text-xl font-bold text-[#190D10] leading-tight line-clamp-2 group-hover:text-[#5E1724] transition-colors">
              {name}
            </h3>
          </Link>

          <div className="flex items-center justify-between gap-2 mt-1.5">
            <p className="text-xs text-[#4A3D40] font-medium truncate">
              {appellation}
            </p>
            <span
              className={cn(
                "text-[11px] sm:text-xs font-semibold shrink-0 whitespace-nowrap",
                stock <= 0
                  ? "text-zinc-500"
                  : stock <= 3
                    ? "text-[#8E4B10]"
                    : "text-[#4A3D40]"
              )}
            >
              {stockNote}
            </span>
          </div>
        </div>

        {/* Price + Dual Action */}
        <div className="pt-2.5 border-t border-[#5E1724]/10 space-y-2.5">
          <div className="flex items-baseline justify-between gap-1.5">
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="font-mono text-base sm:text-xl font-black text-[#5E1724] tracking-tight whitespace-nowrap">
                {formatRawPrice(displayPrice)}
              </span>
              <span className="text-[9.5px] font-bold uppercase text-[#4A3D40] whitespace-nowrap">
                {vatMode === "incl" ? vatInclShort : vatExclShort}
              </span>
            </div>
            <span className="hidden sm:inline font-mono text-[10.5px] text-[#4A3D40] whitespace-nowrap">
              {vatMode === "incl"
                ? `${formatRawPrice(exclVat)} ${vatExclShort}`
                : `${formatRawPrice(inclVat)} ${vatInclShort}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleAdd}
              disabled={isUnavailable}
              title={atLimit ? maxDesktopLabel : stock <= 0 ? t.outOfStock : t.addToCart}
              className={cn(
                "flex-1 h-11 px-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 text-xs font-semibold tracking-tight whitespace-nowrap",
                isUnavailable
                  ? "bg-zinc-200 text-zinc-600 cursor-not-allowed"
                  : cartStatus === "success"
                    ? "bg-[#176B4A] text-white cursor-pointer"
                    : "bg-[#5E1724] hover:bg-[#3D0E17] text-white active:scale-[0.98] cursor-pointer"
              )}
            >
              {cartStatus === "success" ? (
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.added}</span>
                </span>
              ) : stock <= 0 ? (
                <span>{t.outOfStock}</span>
              ) : atLimit ? (
                <span>
                  <span className="sm:hidden">Max</span>
                  <span className="hidden sm:inline">{maxDesktopLabel}</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#DFC078] shrink-0" />
                  <span className="sm:hidden">{mobileAddLabel}</span>
                  <span className="hidden sm:inline">{t.addToCart}</span>
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
