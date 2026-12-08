"use client";

import { useState, useRef, useEffect } from "react";
import { Product } from "@/lib/api";
import { ChevronDown, Check } from "lucide-react";
import Image from "next/image";

interface ProductSelectProps {
  products: Product[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function ProductSelect({ products, value, onChange, placeholder = "Select a wine..." }: ProductSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortedProducts = [...products].sort((a, b) => {
    const nameA = String(a.name).toLowerCase();
    const nameB = String(b.name).toLowerCase();
    const isACollection = nameA.includes("collection") || nameA.includes("coffret") || nameA.includes("set");
    const isBCollection = nameB.includes("collection") || nameB.includes("coffret") || nameB.includes("set");

    if (isACollection && !isBCollection) return 1;
    if (!isACollection && isBCollection) return -1;
    return 0;
  });

  const selectedProduct = products.find(p => p.id === value);
  const isCustom = value === "custom";

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-14 sm:h-16 px-4 bg-white/40 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-between hover:bg-white/60 transition-all focus:outline-none focus:ring-2 focus:ring-[#C9A875]/50 shadow-sm"
      >
        <div className="flex items-center gap-3 overflow-hidden">
          {selectedProduct ? (
            <>
              <div className="relative w-8 h-10 sm:w-10 sm:h-12 bg-white/50 rounded-lg overflow-hidden shrink-0 border border-black/5 shadow-inner p-1">
                <Image
                  src={selectedProduct.image || "/images/wine/red-wine-cutout.png"}
                  alt={selectedProduct.name as string}
                  fill
                  className="object-contain"
                  sizes="40px"
                  loading="eager"
                  unoptimized={true}
                />
              </div>
              <span className="text-sm font-black text-[#1c1c1c] truncate">{selectedProduct.name as string}</span>
            </>
          ) : isCustom ? (
            <div className="flex items-center gap-2">
              <div className="w-8 h-10 sm:w-10 sm:h-12 bg-[#3A4D13]/10 rounded-lg flex items-center justify-center shrink-0 border border-[#3A4D13]/20">
                <span className="text-[#3A4D13] font-black text-lg">+</span>
              </div>
              <span className="text-sm font-black text-[#3A4D13] truncate">Other bottle / Special request...</span>
            </div>
          ) : (
            <span className="text-sm font-medium text-zinc-600/80">{placeholder}</span>
          )}
        </div>
        <ChevronDown className={`w-5 h-5 text-zinc-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-md border border-white/40 shadow-2xl rounded-2xl overflow-hidden max-h-[300px] flex flex-col"
        >
          <div className="overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {sortedProducts.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => { onChange(p.id); setIsOpen(false); }}
                  className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all ${
                    value === p.id ? "bg-[#3A4D13]/10" : "hover:bg-zinc-100"
                  }`}
                >
                  <div className="relative w-10 h-12 bg-white rounded-lg overflow-hidden shrink-0 border border-black/5 p-1 shadow-sm">
                    <Image
                      src={p.image || "/images/wine/red-wine-cutout.png"}
                      alt={p.name as string}
                      fill
                      className="object-contain"
                      sizes="40px"
                      loading="eager"
                      unoptimized={true}
                    />
                  </div>
                  <span className={`text-sm text-left truncate ${value === p.id ? "font-black text-[#3A4D13]" : "font-semibold text-zinc-700"}`}>
                    {p.name as string}
                  </span>
                  {value === p.id && <Check className="w-4 h-4 text-[#3A4D13] ml-auto shrink-0" />}
                </button>
              ))}

              {/* Custom Option */}
              <div className="h-px bg-zinc-200/50 my-1 mx-2" />
              <button
                type="button"
                onClick={() => { onChange("custom"); setIsOpen(false); }}
                className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all ${
                  value === "custom" ? "bg-[#3A4D13]/10" : "hover:bg-zinc-100"
                }`}
              >
                <div className="w-10 h-12 bg-zinc-100 rounded-lg flex items-center justify-center shrink-0 border border-black/5 shadow-sm">
                  <span className="text-zinc-500 font-bold">+</span>
                </div>
                <span className={`text-sm text-left truncate ${value === "custom" ? "font-black text-[#3A4D13]" : "font-semibold text-zinc-700"}`}>
                  Other bottle / Special request...
                </span>
                {value === "custom" && <Check className="w-4 h-4 text-[#3A4D13] ml-auto shrink-0" />}
              </button>
            </div>
          </div>
        )}
    </div>
  );
}
