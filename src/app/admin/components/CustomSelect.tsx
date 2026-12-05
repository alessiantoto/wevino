"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  className?: string;
}

export function CustomSelect({ value, onChange, options, className }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={cn("relative w-full text-sm", className)} ref={selectRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 font-bold text-slate-900 flex items-center justify-between shadow-sm transition-all focus:outline-none focus:ring-1 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23]",
          isOpen && "border-[#4A5D23] ring-1 ring-[#4A5D23]/20"
        )}
      >
        <span>{selectedOption?.label}</span>
        <ChevronDown size={16} className={cn("text-slate-400 transition-transform duration-200", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute z-[100] w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between hover:bg-slate-50 transition-colors",
                  value === option.value ? "text-[#4A5D23] bg-[#4A5D23]/10" : "text-slate-700"
                )}
              >
                {option.label}
                {value === option.value && <Check size={16} className="text-[#4A5D23]" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
