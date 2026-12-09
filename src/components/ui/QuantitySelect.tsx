"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion"; // Actually, we removed framer-motion earlier to avoid lag. Let's stick to standard div.

interface QuantitySelectProps {
  value: number;
  onChange: (value: number) => void;
  presets?: number[];
}

export function QuantitySelect({ 
  value, 
  onChange, 
  presets = [10, 20, 50, 100, 250, 500] 
}: QuantitySelectProps) {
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

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="relative flex items-center h-14 sm:h-16 bg-white/40 rounded-2xl border border-white/20 shadow-sm backdrop-blur-md overflow-hidden transition-all focus-within:ring-2 focus-within:ring-[#C9A875]/50 focus-within:bg-white/60">
        <input
          type="number"
          min="1"
          value={value || ""}
          onChange={(e) => onChange(parseInt(e.target.value) || 0)}
          onFocus={() => setIsOpen(true)}
          className="flex-1 w-full h-full bg-transparent px-4 text-[#1c1c1c] font-black text-lg focus:outline-none placeholder-zinc-500/50"
          placeholder="Ex: 50"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="h-full px-3 text-zinc-500 hover:text-zinc-700 bg-black/5 hover:bg-black/10 transition-colors flex items-center justify-center border-l border-white/20"
        >
          <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-md border border-white/40 shadow-2xl rounded-2xl overflow-hidden max-h-[250px] flex flex-col">
          <div className="overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {presets.map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onChange(preset);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                  value === preset ? "bg-[#C9A875]/20 text-[#1c1c1c] font-black" : "hover:bg-zinc-100 text-zinc-700 font-bold"
                }`}
              >
                <span>{preset} Bouteilles</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
