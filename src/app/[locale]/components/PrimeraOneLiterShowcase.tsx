"use client";

import { useLocale } from "next-intl";
import { Product } from "@/lib/api";
import { ProductCard } from "@/components/product/ProductCard";
import { Sparkles, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";

interface PrimeraOneLiterShowcaseProps {
  initialProduct?: Product;
}

const DEFAULT_1L_PRODUCT: Product = {
  id: "a7137ed8-2fdf-457d-8068-c4f9d02452b6",
  slug: "ulei-extravirgin-1000ml",
  name: {
    ro: "Ulei Extravirgin 1L",
    en: "Extra Virgin Olive Oil 1L",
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
  badge: "NOU · 1 LITRU",
  stock_quantity: 65,
  is_active: true,
  weight: 1.4,
  length_mm: 85,
  width_mm: 85,
  height_mm: 295,
};

export function PrimeraOneLiterShowcase({ initialProduct }: PrimeraOneLiterShowcaseProps) {
  const locale = useLocale();
  const isEn = locale === "en";
  const product = initialProduct || DEFAULT_1L_PRODUCT;

  return (
    <section className="w-full bg-[#FAF7F2] pt-6 pb-10 md:py-12 border-b border-[#4A5D23]/10 relative">
      <div className="container mx-auto px-4 max-w-4xl relative z-10">
        
        {/* Compact, clean Header */}
        <div className="text-center mb-5 md:mb-6">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#4A5D23] bg-[#4A5D23]/10 border border-[#4A5D23]/15 px-2.5 py-0.5 rounded-full mb-1.5">
            <Sparkles className="w-3 h-3 text-[#C9A875]" />
            <span>{isEn ? "Gastronomic Format" : "Format Gastronomic"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight leading-tight">
            {isEn ? (
              <>Pure Extra Virgin <span className="text-[#4A5D23] italic">1 Litre</span></>
            ) : (
              <>Ulei Extravirgin <span className="text-[#4A5D23] italic">1 Litru</span></>
            )}
          </h2>
          <p className="text-xs sm:text-[13px] text-zinc-600 mt-1 max-w-md mx-auto">
            {isEn 
              ? "Cold-pressed in Traiguera, Spain. The best value format for your daily cooking & fresh salads."
              : "Presat la rece în Traiguera (Spania). Formatul cel mai avantajos pentru gătit zilnic și salate."}
          </p>
        </div>

        {/* The Product Card — Exact same shop style! Compact, balanced, zero scroll bloat */}
        <div className="w-full max-w-[270px] sm:max-w-[290px] mx-auto bg-white p-3 rounded-2xl border border-black/[0.04] shadow-xs">
          <ProductCard product={product} />
        </div>

        {/* Sub-card navigation hint */}
        <div className="text-center mt-3">
          <Link
            href="/shop"
            className="text-xs font-semibold text-zinc-500 hover:text-[#4A5D23] transition-colors inline-flex items-center gap-1 group"
          >
            <span>{isEn ? "See all single bottles & sizes in shop" : "Vezi toate sticlele și formatele în magazin"}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform text-[#4A5D23]" />
          </Link>
        </div>

      </div>
    </section>
  );
}
