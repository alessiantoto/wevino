"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import "./article-body.css";
import { Link } from "@/i18n/routing";
import { ArrowRight, BookOpen, ListTree, PackageCheck, Wine } from "lucide-react";
import {
  addHeadingIds,
  enhanceTables,
  splitContentBlocks,
} from "@/lib/blog-utils";
import { WEVINO_WINES, type WineEntry } from "@/lib/data/wines";
import { isRealWineImage } from "@/lib/data/wine-media";
import {
  useWeVinoStore,
  type VatMode,
  type WeVinoLang,
} from "@/store/useWeVinoStore";
import { formatRawPrice } from "@/utils/currency";

export interface EmbedProduct {
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  is_active?: boolean;
}

export interface EmbedGuide {
  slug: string;
  title: string;
  href?: string;
  image?: string;
  category?: string;
  readTime?: string;
}

interface ArticleCopy {
  tocTitle: string;
  discoverWine: string;
  relatedArticle: string;
  shopEyebrow: string;
  shopTitleDefault: string;
  shopSubtitle: string;
  shopBtn: string;
  vatIncl: string;
  vatExcl: string;
  outOfStock: string;
  lastBottles: (n: number) => string;
  inStock: (n: number) => string;
}

const ARTICLE_COPY: Record<WeVinoLang, ArticleCopy> = {
  fr: {
    tocTitle: "Dans cet article",
    discoverWine: "Découvrir ce vin",
    relatedArticle: "Lecture associée",
    shopEyebrow: "WEVINO CELLAR · LIEDEKERKE",
    shopTitleDefault: "Grands Crus & Cuvées d'exception à prix directs",
    shopSubtitle:
      "Bordeaux Classés, Bourgogne, Champagne, Piémont et Toscane en stock réel dans notre cave climatisée. Tarifs TVAC ou HTVA, livraison DPD 48h ou retrait gratuit à Liedekerke.",
    shopBtn: "Explorer la cave",
    vatIncl: "TVAC",
    vatExcl: "HTVA",
    outOfStock: "Épuisé",
    lastBottles: (n) => `Dernières ${n} btl.`,
    inStock: (n) => `${n} btl. en cave`,
  },
  nl: {
    tocTitle: "In dit artikel",
    discoverWine: "Ontdek deze wijn",
    relatedArticle: "Gerelateerd artikel",
    shopEyebrow: "WEVINO WIJNKELDER · LIEDEKERKE",
    shopTitleDefault: "Grands Crus & exclusieve cuvées aan directe prijzen",
    shopSubtitle:
      "Geklasseerde Bordeaux, Bourgondië, Champagne, Piemonte en Toscane uit reële voorraad. Incl. of excl. btw, 48u DPD-levering of gratis afhaling in Liedekerke.",
    shopBtn: "Ontdek de wijnkaart",
    vatIncl: "incl. btw",
    vatExcl: "excl. btw",
    outOfStock: "Uitverkocht",
    lastBottles: (n) => `Laatste ${n} fl.`,
    inStock: (n) => `${n} fl. op stock`,
  },
  en: {
    tocTitle: "In this article",
    discoverWine: "Discover this wine",
    relatedArticle: "Related reading",
    shopEyebrow: "WEVINO CELLAR · LIEDEKERKE",
    shopTitleDefault: "Grands Crus & rare cuvées at direct cellar prices",
    shopSubtitle:
      "Classified Bordeaux, Burgundy, Champagne, Piedmont and Tuscany in live stock in Liedekerke. Incl. or excl. 21% VAT, 48h DPD delivery or free cellar pickup.",
    shopBtn: "Explore the cellar",
    vatIncl: "incl. VAT",
    vatExcl: "excl. VAT",
    outOfStock: "Out of stock",
    lastBottles: (n) => `Last ${n} btl.`,
    inStock: (n) => `${n} btl. in stock`,
  },
  de: {
    tocTitle: "In diesem Artikel",
    discoverWine: "Diesen Wein entdecken",
    relatedArticle: "Weiterführender Artikel",
    shopEyebrow: "WEVINO WEINKELLER · LIEDEKERKE",
    shopTitleDefault: "Grands Crus & seltene Cuvées zu Direktpreisen",
    shopSubtitle:
      "Klassifizierte Bordeaux, Burgund, Champagne, Piemont und Toskana ab Lager in Liedekerke. Inkl. oder exkl. MwSt., 48h DPD-Versand oder kostenlose Abholung.",
    shopBtn: "Weinkeller entdecken",
    vatIncl: "inkl. MwSt.",
    vatExcl: "exkl. MwSt.",
    outOfStock: "Ausverkauft",
    lastBottles: (n) => `Letzte ${n} Fl.`,
    inStock: (n) => `${n} Fl. auf Lager`,
  },
};

const emptySubscribe = () => () => {};

function GuideCard({
  guide,
  copy,
}: {
  guide: EmbedGuide;
  copy: ArticleCopy;
}) {
  const hasRealImage = Boolean(guide.image && guide.image.startsWith("/"));

  return (
    <Link
      href={guide.href || `/blog/${guide.slug}`}
      className="group my-6 p-4 sm:p-5 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/15 hover:border-[#C8A253] transition-colors flex items-center justify-between gap-4 no-underline"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        {hasRealImage ? (
          <div className="relative w-16 h-14 sm:w-20 sm:h-16 rounded-lg overflow-hidden shrink-0 border border-[#E6DDD0]">
            <Image
              src={guide.image!}
              alt={guide.title}
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-11 h-11 rounded-lg shrink-0 bg-[#5E1724] text-[#DFC078] flex items-center justify-center">
            <BookOpen size={18} />
          </div>
        )}
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#785719] block mb-0.5">
            {guide.category
              ? `${copy.relatedArticle} · ${guide.category}`
              : copy.relatedArticle}
            {guide.readTime ? ` · ${guide.readTime}` : ""}
          </span>
          <span className="font-editorial text-sm sm:text-base font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors line-clamp-2 leading-snug block">
            {guide.title}
          </span>
        </div>
      </div>
      <span className="shrink-0 w-9 h-9 rounded-lg bg-[#5E1724] text-[#FAF6F0] flex items-center justify-center group-hover:bg-[#3D0E17] transition-colors">
        <ArrowRight size={15} />
      </span>
    </Link>
  );
}

function resolveRealJournalWineImage(wine: WineEntry): string {
  if (wine.image && isRealWineImage(wine.image)) return wine.image;
  const reg = (wine.region || "").toLowerCase();
  if (reg.includes("bourgogne")) return "/images/blog/journal-bourgogne-blanc.webp";
  if (reg.includes("bordeaux")) return "/images/blog/journal-bordeaux-owc.webp";
  if (reg.includes("champagne") || reg.includes("italie"))
    return "/images/blog/journal-festive-brunello.webp";
  return "/images/blog/journal-bordeaux-trio.webp";
}

function WineInlineCard({
  wine,
  vatMode,
  copy,
  compact = false,
}: {
  wine: WineEntry;
  vatMode: VatMode;
  copy: ArticleCopy;
  compact?: boolean;
}) {
  const activePrice = vatMode === "excl" ? wine.priceExclVat : wine.priceInclVat;
  const vatLabel = vatMode === "excl" ? copy.vatExcl : copy.vatIncl;
  const photoSrc = resolveRealJournalWineImage(wine);
  const stockBadge =
    wine.stock <= 0
      ? copy.outOfStock
      : wine.stock <= 6
      ? copy.lastBottles(wine.stock)
      : copy.inStock(wine.stock);

  const stockColorClass =
    wine.stock <= 0
      ? "bg-red-50 text-red-800 border-red-200"
      : wine.stock <= 6
      ? "bg-[#FAF0D7] text-[#785719] border-[#C8A253]/50"
      : "bg-emerald-50 text-[#176B4A] border-emerald-200";

  if (compact) {
    return (
      <Link
        href={`/product/${wine.slug}`}
        className="group flex flex-row sm:flex-col h-full rounded-2xl sm:rounded-xl bg-white border border-[#5E1724]/12 overflow-hidden hover:border-[#C8A253] transition-colors no-underline shadow-2xs"
      >
        <div className="w-24 sm:w-full h-auto sm:h-48 shrink-0 bg-gradient-to-b from-[#F5EFE6] to-[#EAE0D0] flex items-center justify-center p-2.5 sm:p-3 overflow-hidden">
          <div className="relative w-full h-28 sm:h-full sm:w-auto aspect-[3/4] rounded-xl overflow-hidden border border-[#5E1724]/12 bg-[#ECE6DD] shadow-xs">
            <Image
              src={photoSrc}
              alt={wine.name}
              fill
              sizes="(max-width: 640px) 96px, 190px"
              className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </div>

        <div className="flex flex-col flex-1 min-w-0 p-3.5 sm:p-4 justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#785719] mb-1 block truncate">
              {wine.appellation} · {String(wine.vintage)}
            </span>
            <span className="font-editorial text-[15px] font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors leading-snug line-clamp-2">
              {wine.name}
            </span>
          </div>
          <div className="mt-3 pt-2.5 flex items-center justify-between gap-2 border-t border-[#E6DDD0]/60">
            <div className="flex flex-col">
              <span className="font-mono text-sm font-black text-[#5E1724]">
                {formatRawPrice(activePrice)}
              </span>
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#66585B]">
                {vatLabel}
              </span>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#5E1724] text-[#FAF6F0] flex items-center justify-center group-hover:bg-[#3D0E17] transition-colors shrink-0">
              <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/product/${wine.slug}`}
      className="group my-8 flex flex-col sm:flex-row items-stretch rounded-2xl bg-white border border-[#E6DDD0] overflow-hidden hover:border-[#C8A253] hover:shadow-lg transition-all duration-300 no-underline"
    >
      <div className="relative w-full sm:w-[190px] aspect-[4/3] sm:aspect-auto sm:min-h-[210px] shrink-0 bg-[#ECE6DD] overflow-hidden">
        <Image
          src={photoSrc}
          alt={wine.name}
          fill
          sizes="(max-width: 640px) 100vw, 190px"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-col justify-center gap-2 p-4 sm:p-6 min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10.5px] font-black uppercase tracking-[0.16em] text-[#785719]">
            {wine.region} · {wine.appellation} · {String(wine.vintage)}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${stockColorClass}`}
          >
            <PackageCheck size={11} />
            <span>{stockBadge}</span>
          </span>
        </div>

        <span className="font-editorial text-lg sm:text-xl font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors leading-snug">
          {wine.name}
        </span>

        <span className="text-xs sm:text-[13px] text-[#4A3D40] leading-relaxed line-clamp-2">
          <Wine size={12} className="inline mr-1.5 text-[#5E1724] -mt-0.5" />
          {wine.grapes} · {wine.drinkingWindow} · {wine.servingTemp}
        </span>

        <div className="mt-2 pt-3 border-t border-[#E6DDD0]/70 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-lg sm:text-xl font-black text-[#5E1724]">
              {formatRawPrice(activePrice)}
            </span>
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#66585B]">
              {vatLabel}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#5E1724] text-[#FAF6F0] text-xs font-extrabold uppercase tracking-wider group-hover:bg-[#3D0E17] transition-colors">
            <span>{copy.discoverWine}</span>
            <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function LegacyProductCard({
  product,
  copy,
  compact = false,
}: {
  product: EmbedProduct;
  copy: ArticleCopy;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className={`group flex ${
        compact ? "flex-col h-full" : "my-8 items-stretch"
      } rounded-2xl bg-white border border-[#E6DDD0] overflow-hidden hover:border-[#C8A253] hover:shadow-lg transition-all duration-300 no-underline`}
    >
      <div
        className={`relative ${
          compact ? "aspect-square" : "w-[36%] sm:w-[190px] shrink-0"
        } bg-gradient-to-b from-[#FAF6F0] to-[#F3ECE0]`}
      >
        <Image
          src={
            isRealWineImage(product.image)
              ? product.image
              : "/images/wine/hero-cellar.jpg"
          }
          alt={product.name}
          fill
          sizes="200px"
          className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="flex flex-col justify-center gap-1.5 p-4 min-w-0 flex-1">
        <span className="font-editorial text-sm sm:text-base font-bold text-[#190D10] leading-snug line-clamp-2">
          {product.name}
        </span>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="font-mono text-base font-black text-[#5E1724]">
            {formatRawPrice(Number(product.price) || 0)}
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#5E1724] text-white text-[11px] font-bold">
            <span>{copy.discoverWine}</span>
            <ArrowRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  );
}

function ShopBanner({
  label,
  copy,
}: {
  label?: string;
  copy: ArticleCopy;
}) {
  return (
    <div className="my-8 rounded-xl bg-[#4B121D] text-[#FAF6F0] border border-[#C8A253]/25">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-7">
        <div className="max-w-lg">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#DFC078] mb-1.5">
            {copy.shopEyebrow}
          </p>
          <p className="font-editorial text-xl sm:text-2xl font-bold leading-tight text-white">
            {label || copy.shopTitleDefault}
          </p>
        </div>
        <Link
          href="/shop"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C8A253] hover:bg-[#DFC078] text-[#140609] text-xs font-extrabold uppercase tracking-wider transition-colors no-underline"
        >
          <span>{copy.shopBtn}</span>
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}

export function ArticleBody({
  content,
  products = [],
  relatedGuides = [],
  showToc = true,
  hideTrailingShopCta = false,
  initialLocale,
}: {
  content: string;
  products?: EmbedProduct[];
  relatedGuides?: EmbedGuide[];
  showToc?: boolean;
  hideTrailingShopCta?: boolean;
  initialLocale?: WeVinoLang;
}) {
  const storeLang = useWeVinoStore((s) => s.lang);
  const vatMode = useWeVinoStore((s) => s.vatMode);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const lang: WeVinoLang = mounted
    ? storeLang
    : initialLocale ?? "fr";
  const copy = ARTICLE_COPY[lang] ?? ARTICLE_COPY.fr;

  const wineBySlug = new Map(WEVINO_WINES.map((w) => [w.slug, w]));
  const fallbackBySlug = new Map(products.map((p) => [p.slug, p]));
  const guidesBySlug = new Map(relatedGuides.map((g) => [g.slug, g]));

  const withIds = addHeadingIds(content || "");
  const rawBlocks = splitContentBlocks(withIds.html);
  const blocks = rawBlocks.filter((block, idx) => {
    if (!hideTrailingShopCta || block.type !== "shop") return true;
    const hasLaterContent = rawBlocks.slice(idx + 1).some((b) => {
      if (b.type !== "html") return true;
      const text = b.html.replace(/<[^>]*>/g, "").trim();
      return Boolean(text && !/^[.,;:\s]+$/.test(text));
    });
    return hasLaterContent;
  });

  const hasExplicitGuide = blocks.some(
    (b) => b.type === "ghid" || b.type === "ghiduri"
  );
  const autoGuideToInsert =
    !hasExplicitGuide && relatedGuides.length > 0 ? relatedGuides[0] : null;

  return (
    <div className="article-body">
      {showToc && withIds.toc.length >= 4 && (
        <details className="toc">
          <summary>
            <ListTree size={15} aria-hidden="true" />
            <span>{copy.tocTitle}</span>
          </summary>
          <ol>
            {withIds.toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.text}</a>
              </li>
            ))}
          </ol>
        </details>
      )}

      {blocks.map((block, idx) => {
        if (block.type === "html") {
          const stripped = block.html.replace(/<[^>]*>/g, "").trim();
          if (!stripped || /^[.,;:\s]+$/.test(stripped)) {
            return null;
          }
          return (
            <div key={idx}>
              <div
                dangerouslySetInnerHTML={{
                  __html: enhanceTables(
                    block.html
                      .replace(/<\s*(script|iframe|object|embed|form|style|meta|link|base)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
                      .replace(/<\s*(script|iframe|object|embed|form|meta|link|base)\b[^>]*\/?>/gi, "")
                      .replace(/\s+(on[a-z]+|formaction|srcdoc)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
                      .replace(/(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*'|[^\s>]*?(?:javascript|vbscript):[^\s>]*)/gi, '$1="#"')
                  ),
                }}
              />
              {autoGuideToInsert && idx === 0 && blocks.length > 1 && (
                <GuideCard guide={autoGuideToInsert} copy={copy} />
              )}
            </div>
          );
        }

        if (block.type === "shop") {
          return <ShopBanner key={idx} label={block.label} copy={copy} />;
        }

        if (block.type === "ghid" || block.type === "ghiduri") {
          const foundGuides = block.slugs
            .map((s) => guidesBySlug.get(s))
            .filter(Boolean) as EmbedGuide[];
          if (foundGuides.length === 0) return null;
          return (
            <div key={idx} className="my-6 space-y-3">
              {foundGuides.map((g) => (
                <GuideCard key={g.slug} guide={g} copy={copy} />
              ))}
            </div>
          );
        }

        const matchedWines = block.slugs
          .map((s) => wineBySlug.get(s))
          .filter(Boolean) as WineEntry[];

        if (matchedWines.length > 0) {
          if (block.type === "produs") {
            return (
              <WineInlineCard
                key={idx}
                wine={matchedWines[0]}
                vatMode={vatMode}
                copy={copy}
              />
            );
          }
          return (
            <div
              key={idx}
              className="my-6 sm:my-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
            >
              {matchedWines.map((w) => (
                <WineInlineCard
                  key={w.slug}
                  wine={w}
                  vatMode={vatMode}
                  copy={copy}
                  compact
                />
              ))}
            </div>
          );
        }

        const fallbackProducts = block.slugs
          .map((s) => fallbackBySlug.get(s))
          .filter(Boolean) as EmbedProduct[];
        if (fallbackProducts.length === 0) return null;

        if (block.type === "produs") {
          return (
            <LegacyProductCard
              key={idx}
              product={fallbackProducts[0]}
              copy={copy}
            />
          );
        }

        return (
          <div
            key={idx}
            className="my-6 sm:my-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
          >
            {fallbackProducts.map((p) => (
              <LegacyProductCard
                key={p.slug}
                product={p}
                copy={copy}
                compact
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
