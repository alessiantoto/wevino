"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WeVinoSelectOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

interface WeVinoSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: WeVinoSelectOption[];
  placeholder?: string;
  icon?: ReactNode;
  size?: "md" | "sm";
  align?: "left" | "right";
  triggerClassName?: string;
  menuClassName?: string;
}

/**
 * Accessible luxury dropdown control matching the WeVino storefront palette.
 * Replaces plain native <select> menus in forms, filters, and sort bars.
 */
export function WeVinoSelect({
  id,
  ariaLabel,
  value,
  onChange,
  options,
  placeholder,
  icon,
  size = "md",
  align = "left",
  triggerClassName,
  menuClassName,
}: WeVinoSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (opt: WeVinoSelectOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "w-full flex items-center justify-between gap-2.5 rounded-lg border text-left transition-colors cursor-pointer focus:outline-none",
          size === "sm"
            ? "min-h-[38px] px-3 py-1.5 text-xs font-bold"
            : "h-11 px-3.5 text-sm font-medium",
          open
            ? "bg-white border-[#5E1724] ring-2 ring-[#5E1724]/10 text-[#190D10]"
            : "bg-[#FAF6F0] border-[#5E1724]/20 hover:border-[#5E1724]/45 text-[#190D10]",
          triggerClassName
        )}
      >
        <span className="flex items-center gap-2 min-w-0">
          {icon && <span className="shrink-0 text-[#5E1724]/85">{icon}</span>}
          <span
            className={cn(
              "truncate",
              !selected && "text-[#6B5B5E]"
            )}
          >
            {selected ? selected.label : placeholder || ""}
          </span>
          {selected?.hint && (
            <span className="font-mono text-[11px] text-[#66585B] shrink-0">
              {selected.hint}
            </span>
          )}
        </span>

        <ChevronDown
          className={cn(
            "w-4 h-4 shrink-0 text-[#5E1724]/75 transition-transform duration-200",
            open && "rotate-180 text-[#5E1724]"
          )}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          className={cn(
            "absolute top-[calc(100%+6px)] z-[70] min-w-full w-max max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-[#5E1724]/18 shadow-[0_14px_34px_rgba(25,13,16,0.14)] p-1.5 max-h-64 overflow-y-auto",
            align === "right" ? "right-0" : "left-0",
            menuClassName
          )}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                disabled={opt.disabled}
                onClick={() => handleSelect(opt)}
                className={cn(
                  "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-colors",
                  size === "sm" ? "text-xs" : "text-[13.5px]",
                  opt.disabled
                    ? "text-[#66585B]/45 cursor-not-allowed"
                    : active
                      ? "bg-[#5E1724]/10 text-[#5E1724] font-bold cursor-pointer"
                      : "text-[#190D10] hover:bg-[#FAF6F0] font-medium cursor-pointer"
                )}
              >
                <span className="truncate">{opt.label}</span>
                <span className="flex items-center gap-2 shrink-0">
                  {opt.hint && (
                    <span className="font-mono text-[11px] text-[#66585B]">
                      {opt.hint}
                    </span>
                  )}
                  {active && <Check className="w-3.5 h-3.5 text-[#5E1724]" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
