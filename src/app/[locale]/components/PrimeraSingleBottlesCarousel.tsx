"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { useLocale } from "next-intl";
import { Product } from "@/lib/api";
import { getProductsServer as getProducts } from "@/app/actions/products";
import { ProductCard } from "@/components/product/ProductCard";
import { isProductCollection } from "@/lib/set-flavors";
import { ArrowRight, ChevronLeft, ChevronRight, Store } from "lucide-react";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";

interface PrimeraSingleBottlesCarouselProps {
  initialProducts?: Product[];
}

// Fallback products to ensure 100% resilience
const DEFAULT_500ML_FARGA: Product = {
  id: "500ml-farga-standard",
  slug: "ulei-extravirgin-farga-500ml",
  name: {
    ro: "Ulei Extravirgin Farga 500ml",
    en: "Farga Extra Virgin Olive Oil 500ml",
  },
  description: {
    ro: "Ulei de măsline extravirgin monovarietal din soiul nobil Farga, presat la rece în Traiguera (Spania).",
    en: "Single-varietal extra virgin olive oil from the noble Farga variety, cold-pressed in Spain.",
  },
  price: { RON: 69, EUR: 14 },
  originalPrice: { RON: 89, EUR: 18 },
  price_numeric: 69,
  image: "/images/poze/500ml/normal/ulei_500.webp",
  images: ["/images/poze/500ml/normal/ulei_500.webp"],
  badge: "500 ML",
  stock_quantity: 45,
  is_active: true,
  weight: 0.85,
  length_mm: 65,
  width_mm: 65,
  height_mm: 260,
};

const DEFAULT_1000ML: Product = {
  id: "a7137ed8-2fdf-457d-8068-c4f9d02452b6",
  slug: "ulei-extravirgin-1000ml",
  name: {
    ro: "Ulei Extravirgin 1 Litru",
    en: "Extra Virgin Olive Oil 1 Litre",
  },
  description: {
    ro: "Formatul generos de 1 Litru din Spania (Aceites Peset). Presat la rece, sticlă brună anti-UV.",
    en: "1 Liter gastronomic format from Spain (Aceites Peset). Cold-pressed, UV-protective dark glass.",
  },
  price: { RON: 109, EUR: 22 },
  originalPrice: { RON: 139, EUR: 28 },
  price_numeric: 109,
  image: "/images/poze/1000ml/ulei_1000.webp",
  images: ["/images/poze/1000ml/ulei_1000.webp"],
  badge: "1 LITRU",
  stock_quantity: 65,
  is_active: true,
  weight: 1.4,
  length_mm: 85,
  width_mm: 85,
  height_mm: 295,
};

// Strategic display priority: large formats first, then high-converting flavors
const PRIORITY_SLUG_ORDER = [
  "ulei-extravirgin-1000ml",
  "ulei-extravirgin-farga-500ml",
  "ulei-extravirgin-milenarios-500ml",
  "ulei-extravirgin-trufe-250ml",
  "ulei-extravirgin-picant-250ml",
  "ulei-extravirgin-usturoi-250ml",
  "ulei-extravirgin-hribi-250ml",
  "ulei-extravirgin-portocala-250ml",
  "ulei-extravirgin-lamaie-250ml",
  "ulei-extravirgin-rozmarin-250ml",
  "ulei-extravirgin-oregano-250ml",
  "ulei-extravirgin-piper-250ml",
  "ulei-extravirgin-picant-negru-250ml",
];

export function PrimeraSingleBottlesCarousel({ initialProducts }: PrimeraSingleBottlesCarouselProps) {
  const locale = useLocale();
  const isEn = locale === "en";
  const scrollRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    if (!initialProducts || initialProducts.length === 0) {
      getProducts().then((res) => {
        if (res && res.length > 0) setProducts(res);
      }).catch(console.error);
    }
  }, [initialProducts]);

  // Combine live products with fallbacks if 500ml or 1L are not yet loaded
  const singleProducts = useMemo(() => {
    let pool = products.filter((p) => !isProductCollection(p));
    
    // Ensure 1L exists
    if (!pool.some((p) => p.slug === "ulei-extravirgin-1000ml")) {
      pool.push(DEFAULT_1000ML);
    }
    // Ensure 500ml Farga normal exists
    if (!pool.some((p) => p.slug === "ulei-extravirgin-farga-500ml")) {
      pool.push(DEFAULT_500ML_FARGA);
    }

    return pool.sort((a, b) => {
      const idxA = PRIORITY_SLUG_ORDER.indexOf(a.slug);
      const idxB = PRIORITY_SLUG_ORDER.indexOf(b.slug);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return 0;
    });
  }, [products]);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = direction === "left" ? -340 : 340;
    scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  return (
    <section id="sticle-individuale" className="w-full bg-[#FAF7F2] py-4 sm:py-10 border-b border-[#4A5D23]/10 relative overflow-hidden scroll-mt-14">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        
        {/* Pure, Clean Header */}
        <div className="flex items-end justify-between mb-3">
          <div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-zinc-900 tracking-tight">
              {isEn ? "Our Oils" : "Uleiurile Noastre"}
            </h2>
            <p className="text-[11.5px] sm:text-[13.5px] text-zinc-600 font-semibold mt-0.5">
              {isEn ? "Pure extra virgin olive oil and cold-infused natural flavors" : "Ulei extravirgin pur și infuzii naturale la rece"}
            </p>
          </div>

          {/* Desktop Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              aria-label="Scroll left"
              className="w-8 h-8 rounded-full bg-white border border-black/10 shadow-xs flex items-center justify-center text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              aria-label="Scroll right"
              className="w-8 h-8 rounded-full bg-white border border-black/10 shadow-xs flex items-center justify-center text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Swipe Carousel — 2 Rows on all devices */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="grid grid-rows-2 grid-flow-col auto-cols-[195px] sm:auto-cols-[250px] md:auto-cols-[270px] gap-2 sm:gap-4 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-2 pt-0.5 -mx-4 px-4 sm:-mx-6 sm:px-6 snap-x snap-mandatory scroll-smooth"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {singleProducts.map((product) => (
            <div
              key={product.id}
              className="w-[195px] sm:w-[250px] md:w-[270px] shrink-0 snap-start flex flex-col justify-between bg-transparent p-2 sm:p-3 h-full"
            >
              <ProductCard product={product} />
            </div>
          ))}

          {/* End-Cap Card: Luxury Full-Card Portal to Shop */}
          <Link
            href="/shop"
            className={cn(
              "w-[195px] sm:w-[250px] md:w-[270px] shrink-0 snap-start flex flex-col justify-between items-center text-center p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#2C3A12] via-[#24300E] to-[#18220A] text-white hover:brightness-105 transition-all duration-300 shadow-xs hover:shadow-lg group cursor-pointer border border-[#C9A875]/35 relative overflow-hidden h-full",
              singleProducts.length % 2 === 0 ? "row-span-2" : "row-span-1"
            )}
          >
            {/* Subtle luxury ambient glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#C9A875]/15 rounded-full blur-xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-[#4A5D23]/30 rounded-full blur-xl pointer-events-none" />

            <div className="w-full flex justify-center z-10">
              <span className="inline-flex items-center gap-1 text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-[#C9A875] bg-[#C9A875]/15 border border-[#C9A875]/25 px-2 py-0.5 rounded-full">
                {isEn ? "FULL BOUTIQUE" : "MAGAZIN COMPLET"}
              </span>
            </div>

            <div className="flex-1 flex flex-col justify-center items-center py-2 z-10">
              <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#C9A875]/25 to-[#C9A875]/10 border border-[#C9A875]/40 flex items-center justify-center text-[#C9A875] mb-2 shadow-inner group-hover:scale-105 group-hover:border-[#C9A875] group-hover:bg-[#C9A875] group-hover:text-[#2C3A12] transition-all duration-300">
                <Store className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-[13px] sm:text-[16px] font-black tracking-tight text-white leading-tight">
                {isEn ? "All Products" : "Descoperă Tot"}
              </h3>
              <p className="text-[10px] sm:text-[12px] text-zinc-300/85 font-medium mt-1 leading-snug">
                {isEn ? "15 bottles & gift sets" : "15 sticle & seturi cadou"}
              </p>
            </div>

            {/* Bottom Button matching ProductCard button baseline */}
            <div className="w-full z-10 pt-1">
              <div className="w-full h-8 sm:h-11 rounded-lg sm:rounded-xl bg-[#C9A875] hover:bg-[#D8B988] text-[#24300E] font-black text-[10.5px] sm:text-[13px] tracking-wide flex items-center justify-center gap-1 sm:gap-1.5 shadow-sm transition-all group-hover:brightness-105 whitespace-nowrap">
                <span>{isEn ? "Explore Shop" : "Vezi Magazinul"}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </Link>
        </div>

        {/* Buton „Vezi Magazinul” plasat elegant SUB rânduri */}
        <div className="text-center mt-3 sm:mt-4">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#2C3A12] bg-white border border-[#2C3A12]/15 hover:border-[#2C3A12]/30 hover:bg-[#FAF8F5] px-5 py-2.5 rounded-xl transition-all shadow-xs group active:scale-95"
          >
            <span>{isEn ? "View all products in shop" : "Vezi toate produsele în magazin"}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#4A5D23] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}


