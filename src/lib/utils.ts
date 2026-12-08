import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Universal helper to extract localized strings from JSONB fields or plain strings.
 * Prioritizes the current locale, then falls back to 'fr' or 'en', then an empty string.
 */
export function getLocalized(field: any, locale: string): string {
  if (!field) return "";
  if (typeof field === 'string') return field;
  if (typeof field === 'object') {
    return field[locale] || field['fr'] || field['en'] || "";
  }
  return String(field);
}

const COLOR_MAP: Record<string, string> = {
  "ROUGE": "bg-[#5E1724]",
  "RED": "bg-[#5E1724]",
  "BLANC": "bg-[#F4EBCE]",
  "WHITE": "bg-[#F4EBCE]",
  "BULLES": "bg-[#C8A253]",
  "CHAMPAGNE": "bg-[#C8A253]",
  "SPARKLING": "bg-[#C8A253]",
  "LIQUOREUX": "bg-amber-600",
  "SWEET": "bg-amber-600",
  "ORANGE": "bg-orange-500",
  "NOIR": "bg-zinc-900",
  "BLACK": "bg-zinc-900",
  "DEFAULT": "bg-zinc-800",
};

export function getVariantColorClass(name: string): string {
  if (!name) return COLOR_MAP["DEFAULT"];
  const upper = name.toUpperCase().trim();
  if (COLOR_MAP[upper]) return COLOR_MAP[upper];
  const n = name.toLowerCase();
  if (n.includes('rouge') || n.includes('red')) return 'bg-[#5E1724]';
  if (n.includes('blanc') || n.includes('white')) return 'bg-[#F4EBCE]';
  if (n.includes('bulle') || n.includes('champ') || n.includes('spark')) return 'bg-[#C8A253]';
  if (n.includes('liquoreux') || n.includes('sauternes') || n.includes('sweet')) return 'bg-amber-600';
  if (n.includes('orange')) return 'bg-orange-500';
  return COLOR_MAP["DEFAULT"];
}
