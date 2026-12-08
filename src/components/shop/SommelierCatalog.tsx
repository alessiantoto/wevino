"use client";

import {
  Suspense,
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
  useDeferredValue,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  LayoutGrid,
  TableProperties,
  Wine,
  RotateCcw,
  Check,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowUpDown,
  MapPin,
  ShoppingBag,
  Award,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { ProductCard } from "@/components/product/ProductCard";
import {
  WEVINO_WINES,
  WINE_REGIONS,
  wineToProduct,
  type WineColor,
  type WineEntry,
} from "@/lib/data/wines";
import { useWeVinoStore, type VatMode } from "@/store/useWeVinoStore";
import { useCartStore } from "@/store/useCartStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import { formatRawPrice } from "@/utils/currency";
import { cn } from "@/lib/utils";
import { WeVinoSelect } from "@/components/ui/WeVinoSelect";

interface SommelierCatalogProps {
  wines?: WineEntry[];
  initialRegion?: string;
  initialCountry?: string;
  initialAppellation?: string;
  initialFormat?: string;
  initialColor?: string;
  initialVintage?: string;
  initialSearch?: string;
  initialRareOnly?: boolean;
  initialInStockOnly?: boolean;
  initialSort?: string;
  initialView?: "grid" | "table";
  initialPage?: number;
  previewLimit?: number;
  isPreview?: boolean;
}

const ITEMS_PER_PAGE = 24;

function normalizePage(raw?: string | number | null): number {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function buildPageTokens(current: number, total: number): (number | "dots")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const tokens: (number | "dots")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) tokens.push("dots");
  for (let i = start; i <= end; i++) tokens.push(i);
  if (end < total - 1) tokens.push("dots");
  tokens.push(total);
  return tokens;
}

type SortKey =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "vintage-asc"
  | "vintage-desc"
  | "name-asc"
  | "stock-desc";
type VintageBucket = "all" | "nv" | "mature" | "prime" | "young";
type PriceBucket = "all" | "under25" | "25to60" | "over60";

const WINE_APPELLATIONS: string[] = Array.from(
  new Set(WEVINO_WINES.map((w) => w.appellation))
).sort((a, b) => a.localeCompare(b, "fr"));

const COUNTRY_COUNTS = WEVINO_WINES.reduce<Record<string, number>>((acc, w) => {
  acc[w.country] = (acc[w.country] ?? 0) + 1;
  return acc;
}, {});

const WINE_COUNTRIES: string[] = Array.from(
  new Set(WEVINO_WINES.map((w) => w.country))
).sort(
  (a, b) =>
    (COUNTRY_COUNTS[b] ?? 0) - (COUNTRY_COUNTS[a] ?? 0) ||
    a.localeCompare(b, "fr")
);

const HAS_OUT_OF_STOCK = WEVINO_WINES.some((w) => w.stock <= 0);

const COUNTRY_LABELS: Record<string, Record<"fr" | "nl" | "en" | "de", string>> = {
  France: { fr: "France", nl: "Frankrijk", en: "France", de: "Frankreich" },
  Italie: { fr: "Italie", nl: "Italië", en: "Italy", de: "Italien" },
  Espagne: { fr: "Espagne", nl: "Spanje", en: "Spain", de: "Spanien" },
  Allemagne: { fr: "Allemagne", nl: "Duitsland", en: "Germany", de: "Deutschland" },
  "Nouvelle-Zélande": {
    fr: "Nouvelle-Zélande",
    nl: "Nieuw-Zeeland",
    en: "New Zealand",
    de: "Neuseeland",
  },
  Australie: { fr: "Australie", nl: "Australië", en: "Australia", de: "Australien" },
  Chili: { fr: "Chili", nl: "Chili", en: "Chile", de: "Chile" },
  "États-Unis": {
    fr: "États-Unis",
    nl: "Verenigde Staten",
    en: "United States",
    de: "USA",
  },
};

function getLocalizedCountry(
  country: string,
  lang: "fr" | "nl" | "en" | "de"
): string {
  return COUNTRY_LABELS[country]?.[lang] ?? country;
}

const WINE_FORMATS: string[] = Array.from(
  new Set(WEVINO_WINES.map((w) => w.format))
).sort((a, b) => (a === "75 cl" ? -1 : b === "75 cl" ? 1 : a.localeCompare(b)));

const COLOR_DOT: Record<WineColor, string> = {
  rouge: "bg-[#6E1324]",
  blanc: "bg-[#D4B46A]",
  bulles: "bg-[#E2C675]",
  liquoreux: "bg-[#C47B2B]",
};

const VALID_VINTAGES = new Set<VintageBucket>(["all", "nv", "mature", "prime", "young"]);
const VALID_PRICES = new Set<PriceBucket>(["all", "under25", "25to60", "over60"]);
const VALID_SORTS = new Set<SortKey>([
  "featured",
  "price-asc",
  "price-desc",
  "vintage-asc",
  "vintage-desc",
  "name-asc",
  "stock-desc",
]);

function normalizeVintage(v?: string | null): VintageBucket {
  if (v && VALID_VINTAGES.has(v as VintageBucket)) return v as VintageBucket;
  return "all";
}

function normalizePrice(p?: string | null): PriceBucket {
  if (p && VALID_PRICES.has(p as PriceBucket)) return p as PriceBucket;
  return "all";
}

function normalizeSort(s?: string | null): SortKey {
  if (s && VALID_SORTS.has(s as SortKey)) return s as SortKey;
  return "featured";
}

function matchesFilters(
  w: WineEntry,
  opts: {
    search: string;
    color: string;
    country: string;
    region: string;
    appellation: string;
    format: string;
    vintage: VintageBucket;
    price: PriceBucket;
    rareOnly: boolean;
    inStockOnly: boolean;
    vatMode: VatMode;
  },
  precomputedHay?: string
): boolean {
  if (opts.color !== "all" && w.color !== opts.color) return false;
  if (opts.country !== "all" && w.country !== opts.country) return false;
  if (opts.region !== "all" && w.region !== opts.region) return false;
  if (opts.appellation !== "all" && w.appellation !== opts.appellation) return false;
  if (opts.format !== "all" && w.format !== opts.format) return false;
  if (opts.rareOnly && !w.isRare) return false;
  if (opts.inStockOnly && w.stock <= 0) return false;

  const activePrice = opts.vatMode === "excl" ? w.priceExclVat : w.priceInclVat;
  if (opts.price === "under25" && activePrice >= 25) return false;
  if (opts.price === "25to60" && (activePrice < 25 || activePrice > 60)) return false;
  if (opts.price === "over60" && activePrice <= 60) return false;

  if (opts.vintage !== "all") {
    if (opts.vintage === "nv") {
      if (w.vintage !== "NV") return false;
    } else {
      if (w.vintage === "NV") return false;
      if (opts.vintage === "mature" && w.vintage > 2016) return false;
      if (opts.vintage === "prime" && (w.vintage < 2017 || w.vintage > 2019)) return false;
      if (opts.vintage === "young" && w.vintage < 2020) return false;
    }
  }

  if (opts.search) {
    const hay =
      precomputedHay ??
      `${w.name} ${w.producer} ${w.region} ${w.appellation} ${w.country} ${w.vintage} ${w.grapes} ${w.format} ${w.tastingNotes.fr} ${w.tastingNotes.nl} ${w.tastingNotes.en} ${(w.tastingNotes as Record<string, string>).de ?? ""} ${w.pairings.fr} ${w.pairings.nl} ${w.pairings.en} ${(w.pairings as Record<string, string>).de ?? ""}`.toLowerCase();
    if (!hay.includes(opts.search)) return false;
  }

  return true;
}

interface SyncedUrlState {
  search: string;
  color: string;
  country: string;
  region: string;
  appellation: string;
  format: string;
  vintage: VintageBucket;
  price: PriceBucket;
  rareOnly: boolean;
  inStockOnly: boolean;
  sortBy: SortKey;
  viewMode: "grid" | "table";
  page: number;
}

function serializeCatalogQuery(s: SyncedUrlState): string {
  const params = new URLSearchParams();
  const q = s.search.trim();
  if (q) params.set("q", q);
  if (s.country !== "all") params.set("country", s.country);
  if (s.region !== "all") params.set("region", s.region);
  if (s.appellation !== "all") params.set("appellation", s.appellation);
  if (s.format !== "all") params.set("format", s.format);
  if (s.color !== "all") params.set("color", s.color);
  if (s.vintage !== "all") params.set("vintage", s.vintage);
  if (s.price !== "all") params.set("budget", s.price);
  if (s.rareOnly) params.set("rare", "1");
  if (s.inStockOnly) params.set("stock", "1");
  if (s.sortBy !== "featured") params.set("sort", s.sortBy);
  if (s.viewMode !== "grid") params.set("view", s.viewMode);
  if (s.page > 1) params.set("page", String(s.page));
  return params.toString();
}

function CatalogUrlSync({
  state,
  onApplyFromUrl,
}: {
  state: SyncedUrlState;
  onApplyFromUrl: (next: SyncedUrlState) => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const lastWrittenQueryRef = useRef<string | null>(null);
  const currentUrlString = searchParams.toString();

  // Read external URL changes (e.g. navbar links or browser Back/Forward)
  useEffect(() => {
    if (lastWrittenQueryRef.current === currentUrlString) {
      return;
    }
    const parsed: SyncedUrlState = {
      search: searchParams.get("q") || "",
      country: searchParams.get("country") || "all",
      region: searchParams.get("region") || "all",
      appellation: searchParams.get("appellation") || "all",
      format: searchParams.get("format") || "all",
      color: searchParams.get("color") || "all",
      vintage: normalizeVintage(searchParams.get("vintage")),
      price: normalizePrice(searchParams.get("budget")),
      rareOnly: searchParams.get("rare") === "1",
      inStockOnly: searchParams.get("stock") === "1",
      sortBy: normalizeSort(searchParams.get("sort")),
      viewMode: searchParams.get("view") === "table" ? "table" : "grid",
      page: normalizePage(searchParams.get("page")),
    };
    lastWrittenQueryRef.current = currentUrlString;
    onApplyFromUrl(parsed);
  }, [currentUrlString, searchParams, onApplyFromUrl]);

  // Write filter changes to URL cleanly (debounced lightly for search typing)
  useEffect(() => {
    const nextQuery = serializeCatalogQuery(state);
    if (nextQuery === currentUrlString || nextQuery === lastWrittenQueryRef.current) {
      return;
    }
    const delay = state.search !== (searchParams.get("q") || "") ? 180 : 0;
    const timer = setTimeout(() => {
      lastWrittenQueryRef.current = nextQuery;
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [state, currentUrlString, pathname, router, searchParams]);

  return null;
}

const DE_CATALOG_FALLBACK: (typeof WEVINO_COPY)["fr"]["catalog"] = {
  eyebrow: "KELLER LIEDEKERKE · LIVE-BESTAND",
  title: "Die WeVino",
  titleAccent: "Weinkarte",
  subtitle:
    "Klimatisiert gelagerte Grands Crus und Terroir-Weine mit transparenter Angabe exkl. & inkl. 21 % MwSt.",
  searchPlaceholder: "Suche nach Weingut, Château, Region...",
  viewGrid: "Keller-Karten",
  viewTable: "Sommelier-Tabelle",
  allColors: "Alle Farben",
  allRegions: "Alle Regionen",
  allVintages: "Alle Jahrgänge",
  inStockOnly: "Nur auf Lager",
  rareOnly: "Raritäten (≤3 Fl.)",
  sortFeatured: "Sommelier-Wahl",
  sortPriceAsc: "Preis: aufsteigend",
  sortPriceDesc: "Preis: absteigend",
  sortVintageAsc: "Älteste Jahrgänge zuerst",
  sortVintageDesc: "Neueste Jahrgänge zuerst",
  inclVatLabel: "MwSt. inkl.",
  exclVatLabel: "Exkl. MwSt.",
  bottlesLeft: "Fl. auf Lager",
  lastCase: "Letzte Fl.",
  outOfStock: "Ausverkauft",
  addToCart: "In den Keller",
  added: "Hinzugefügt",
  orderWhatsApp: "Beratung anfragen",
  alertStock: "Verfügbarkeit anfragen",
  colWine: "Flasche & Weingut",
  colRegion: "Region / Appellation",
  colVintage: "Jahrgang",
  colPrice: "Preis",
  colStock: "Bestand",
  colAction: "1-Klick Aktion",
  noResults: "Keine Weine entsprechen Ihren aktuellen Filtern.",
  resetFilters: "Filter zurücksetzen",
};

const DE_COLORS_FALLBACK: Record<string, string> = {
  rouge: "Rotwein",
  blanc: "Weißwein",
  bulles: "Champagner & Schaumwein",
  liquoreux: "Süßwein / Sauternes",
  rose: "Rosé",
};

export function SommelierCatalog({
  wines,
  initialRegion = "all",
  initialCountry = "all",
  initialAppellation = "all",
  initialFormat = "all",
  initialColor = "all",
  initialVintage = "all",
  initialSearch = "",
  initialRareOnly = false,
  initialInStockOnly = false,
  initialSort = "featured",
  initialView,
  initialPage = 1,
  previewLimit,
  isPreview = false,
}: SommelierCatalogProps) {
  const activeWines = useMemo(
    () => (wines && wines.length > 0 ? wines : WEVINO_WINES),
    [wines]
  );

  const dynamicAppellations = useMemo(
    () => Array.from(new Set(activeWines.map((w) => w.appellation))).sort((a, b) => a.localeCompare(b, "fr")),
    [activeWines]
  );

  const dynamicCountries = useMemo(() => {
    const counts = activeWines.reduce<Record<string, number>>((acc, w) => {
      acc[w.country] = (acc[w.country] ?? 0) + 1;
      return acc;
    }, {});
    return Array.from(new Set(activeWines.map((w) => w.country))).sort(
      (a, b) => (counts[b] ?? 0) - (counts[a] ?? 0) || a.localeCompare(b, "fr")
    );
  }, [activeWines]);

  const dynamicFormats = useMemo(
    () =>
      Array.from(new Set(activeWines.map((w) => w.format))).sort((a, b) => {
        if (a === "75 cl") return -1;
        if (b === "75 cl") return 1;
        return a.localeCompare(b, "fr");
      }),
    [activeWines]
  );

  const hasOutOfStock = useMemo(() => activeWines.some((w) => w.stock <= 0), [activeWines]);
  const { vatMode, toggleVatMode } = useWeVinoStore();
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const { items: cartItems, addItem } = useCartStore();
  const copyMap = WEVINO_COPY as Record<string, (typeof WEVINO_COPY)["fr"]>;
  const localizedCopy = copyMap[lang];
  const t =
    localizedCopy?.catalog ?? (lang === "de" ? DE_CATALOG_FALLBACK : WEVINO_COPY.fr.catalog);
  const colorLabels =
    localizedCopy?.colors ?? (lang === "de" ? DE_COLORS_FALLBACK : WEVINO_COPY.fr.colors);

  const [search, setSearch] = useState(initialSearch || "");
  const [selectedColor, setSelectedColor] = useState<string>(initialColor || "all");
  const [selectedCountry, setSelectedCountry] = useState<string>(initialCountry || "all");
  const [selectedRegion, setSelectedRegion] = useState<string>(initialRegion || "all");
  const [selectedAppellation, setSelectedAppellation] = useState<string>(
    initialAppellation || "all"
  );
  const [selectedFormat, setSelectedFormat] = useState<string>(initialFormat || "all");
  const [vintageBucket, setVintageBucket] = useState<VintageBucket>(
    normalizeVintage(initialVintage)
  );
  const [priceBucket, setPriceBucket] = useState<PriceBucket>("all");
  const [rareOnly, setRareOnly] = useState<boolean>(initialRareOnly);
  const [inStockOnly, setInStockOnly] = useState<boolean>(initialInStockOnly);
  const [sortBy, setSortBy] = useState<SortKey>(normalizeSort(initialSort));
  const [viewMode, setViewMode] = useState<"grid" | "table">(
    initialView ?? (isPreview ? "table" : "grid")
  );
  const [currentPage, setCurrentPage] = useState<number>(normalizePage(initialPage));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [appellationOpen, setAppellationOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const catalogTopRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const appellationRef = useRef<HTMLDivElement>(null);
  const skipNextPageResetRef = useRef(false);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
      if (regionRef.current && !regionRef.current.contains(e.target as Node)) {
        setRegionOpen(false);
      }
      if (appellationRef.current && !appellationRef.current.contains(e.target as Node)) {
        setAppellationOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const applyFromUrl = useCallback((next: SyncedUrlState) => {
    skipNextPageResetRef.current = true;
    setSearch((prev) => (prev === next.search ? prev : next.search));
    setSelectedColor((prev) => (prev === next.color ? prev : next.color));
    setSelectedCountry((prev) => (prev === next.country ? prev : next.country));
    setSelectedRegion((prev) => (prev === next.region ? prev : next.region));
    setSelectedAppellation((prev) =>
      prev === next.appellation ? prev : next.appellation
    );
    setSelectedFormat((prev) => (prev === next.format ? prev : next.format));
    setVintageBucket((prev) => (prev === next.vintage ? prev : next.vintage));
    setPriceBucket((prev) => (prev === next.price ? prev : next.price));
    setRareOnly((prev) => (prev === next.rareOnly ? prev : next.rareOnly));
    setInStockOnly((prev) => (prev === next.inStockOnly ? prev : next.inStockOnly));
    setSortBy((prev) => (prev === next.sortBy ? prev : next.sortBy));
    setViewMode((prev) => (prev === next.viewMode ? prev : next.viewMode));
    setCurrentPage((prev) => (prev === next.page ? prev : next.page));
  }, []);

  const cartQtyById = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cartItems) {
      map.set(item.id, (map.get(item.id) ?? 0) + item.quantity);
    }
    return map;
  }, [cartItems]);

  const normalizedSearch = search.trim().toLowerCase();
  const deferredSearch = useDeferredValue(normalizedSearch);

  const searchIndexMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const w of activeWines) {
      const tastingDe = (w.tastingNotes as Record<string, string>).de ?? "";
      const pairingsDe = (w.pairings as Record<string, string>).de ?? "";
      map.set(
        w.id,
        `${w.name} ${w.producer} ${w.region} ${w.appellation} ${w.country} ${w.vintage} ${w.grapes} ${w.format} ${w.tastingNotes.fr} ${w.tastingNotes.nl} ${w.tastingNotes.en} ${tastingDe} ${w.pairings.fr} ${w.pairings.nl} ${w.pairings.en} ${pairingsDe}`.toLowerCase()
      );
    }
    return map;
  }, [activeWines]);

  const currentFilters = useMemo(
    () => ({
      search: deferredSearch,
      color: selectedColor,
      country: selectedCountry,
      region: selectedRegion,
      appellation: selectedAppellation,
      format: selectedFormat,
      vintage: vintageBucket,
      price: priceBucket,
      rareOnly,
      inStockOnly,
      vatMode,
    }),
    [
      deferredSearch,
      selectedColor,
      selectedCountry,
      selectedRegion,
      selectedAppellation,
      selectedFormat,
      vintageBucket,
      priceBucket,
      rareOnly,
      inStockOnly,
      vatMode,
    ]
  );

  const secondaryFiltersCount =
    (selectedColor !== "all" ? 1 : 0) +
    (selectedCountry !== "all" ? 1 : 0) +
    (selectedFormat !== "all" ? 1 : 0) +
    (vintageBucket !== "all" ? 1 : 0) +
    (priceBucket !== "all" ? 1 : 0) +
    (rareOnly ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const activeFiltersCount =
    secondaryFiltersCount +
    (selectedRegion !== "all" ? 1 : 0) +
    (selectedAppellation !== "all" ? 1 : 0);

  const facetCounts = useMemo(() => {
    const colors: Record<WineColor, number> = {
      rouge: 0,
      blanc: 0,
      bulles: 0,
      liquoreux: 0,
    };
    const countries: Record<string, number> = {};
    for (const c of dynamicCountries) countries[c] = 0;

    const regions: Record<string, number> = {};
    for (const r of WINE_REGIONS) regions[r] = 0;

    const appellations: Record<string, number> = {};
    for (const a of dynamicAppellations) appellations[a] = 0;

    const formats: Record<string, number> = {};
    for (const f of dynamicFormats) formats[f] = 0;

    const vintages: Record<VintageBucket, number> = {
      all: 0,
      nv: 0,
      mature: 0,
      prime: 0,
      young: 0,
    };
    const prices: Record<PriceBucket, number> = {
      all: 0,
      under25: 0,
      "25to60": 0,
      over60: 0,
    };

    let allRegionsCount = 0;
    let allAppellationsCount = 0;
    let rareCount = 0;
    let inStockCount = 0;

    const f = currentFilters;

    for (const w of activeWines) {
      if (f.search) {
        const hay = searchIndexMap.get(w.id) || "";
        if (!hay.includes(f.search)) continue;
      }

      const activePrice = f.vatMode === "excl" ? w.priceExclVat : w.priceInclVat;
      const pBucket: PriceBucket =
        activePrice < 25 ? "under25" : activePrice <= 60 ? "25to60" : "over60";
      const vBucket: VintageBucket =
        w.vintage === "NV"
          ? "nv"
          : w.vintage <= 2016
            ? "mature"
            : w.vintage <= 2019
              ? "prime"
              : "young";

      const mColor = f.color === "all" || w.color === f.color;
      const mCountry = f.country === "all" || w.country === f.country;
      const mRegion = f.region === "all" || w.region === f.region;
      const mApp = f.appellation === "all" || w.appellation === f.appellation;
      const mFormat = f.format === "all" || w.format === f.format;
      const mRare = !f.rareOnly || Boolean(w.isRare);
      const mStock = !f.inStockOnly || w.stock > 0;
      const mPrice = f.price === "all" || f.price === pBucket;
      const mVintage = f.vintage === "all" || f.vintage === vBucket;

      const nonGeoPass =
        mColor && mFormat && mRare && mStock && mPrice && mVintage;

      if (nonGeoPass) {
        countries[w.country] = (countries[w.country] ?? 0) + 1;
        regions[w.region] = (regions[w.region] ?? 0) + 1;
        allRegionsCount += 1;
      }

      const miss =
        (mColor ? 0 : 1) +
        (mCountry ? 0 : 1) +
        (mRegion ? 0 : 1) +
        (mApp ? 0 : 1) +
        (mFormat ? 0 : 1) +
        (mRare ? 0 : 1) +
        (mStock ? 0 : 1) +
        (mPrice ? 0 : 1) +
        (mVintage ? 0 : 1);

      if (miss > 1) continue;

      if (miss === (mColor ? 0 : 1)) {
        colors[w.color] = (colors[w.color] ?? 0) + 1;
      }
      if (miss === (mApp ? 0 : 1)) {
        appellations[w.appellation] = (appellations[w.appellation] ?? 0) + 1;
        allAppellationsCount += 1;
      }
      if (miss === (mFormat ? 0 : 1)) {
        formats[w.format] = (formats[w.format] ?? 0) + 1;
      }
      if (miss === (mVintage ? 0 : 1)) {
        vintages.all += 1;
        vintages[vBucket] += 1;
      }
      if (miss === (mPrice ? 0 : 1)) {
        prices.all += 1;
        prices[pBucket] += 1;
      }
      if (miss === (mRare ? 0 : 1) && w.isRare) {
        rareCount += 1;
      }
      if (miss === (mStock ? 0 : 1) && w.stock > 0) {
        inStockCount += 1;
      }
    }

    return {
      colors,
      countries,
      regions,
      allRegionsCount,
      appellations,
      allAppellationsCount,
      formats,
      vintages,
      prices,
      rareCount,
      inStockCount,
    };
  }, [activeWines, dynamicCountries, dynamicAppellations, dynamicFormats, currentFilters, searchIndexMap]);

  const handleSelectRegion = (nextRegion: string) => {
    setSelectedRegion(nextRegion);
    if (nextRegion !== "all") {
      if (selectedCountry !== "all") {
        const hasMatchInCountry = activeWines.some(
          (w) => w.region === nextRegion && w.country === selectedCountry
        );
        if (!hasMatchInCountry) setSelectedCountry("all");
      }
      if (selectedAppellation !== "all") {
        const hasMatchInApp = activeWines.some(
          (w) => w.region === nextRegion && w.appellation === selectedAppellation
        );
        if (!hasMatchInApp) setSelectedAppellation("all");
      }
    }
  };

  const handleSelectCountry = (nextCountry: string) => {
    setSelectedCountry(nextCountry);
    if (nextCountry !== "all") {
      if (
        selectedRegion !== "all" &&
        !activeWines.some((w) => w.country === nextCountry && w.region === selectedRegion)
      ) {
        setSelectedRegion("all");
      }
      if (
        selectedAppellation !== "all" &&
        !activeWines.some(
          (w) => w.country === nextCountry && w.appellation === selectedAppellation
        )
      ) {
        setSelectedAppellation("all");
      }
    }
  };

  const visibleAppellations = useMemo(() => {
    if (selectedRegion === "all" && selectedCountry === "all") return dynamicAppellations;
    return dynamicAppellations.filter(
      (a) => (facetCounts.appellations[a] ?? 0) > 0 || selectedAppellation === a
    );
  }, [dynamicAppellations, selectedRegion, selectedCountry, selectedAppellation, facetCounts.appellations]);

  const filteredWines = useMemo(() => {
    const list = activeWines.filter((w) =>
      matchesFilters(w, currentFilters, searchIndexMap.get(w.id))
    );
    const getUnit = (w: WineEntry) =>
      vatMode === "excl" ? w.priceExclVat : w.priceInclVat;

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return getUnit(a) - getUnit(b);
      if (sortBy === "price-desc") return getUnit(b) - getUnit(a);
      if (sortBy === "vintage-asc") {
        const va = a.vintage === "NV" ? 9999 : a.vintage;
        const vb = b.vintage === "NV" ? 9999 : b.vintage;
        return va - vb;
      }
      if (sortBy === "vintage-desc") {
        const va = a.vintage === "NV" ? 0 : a.vintage;
        const vb = b.vintage === "NV" ? 0 : b.vintage;
        return vb - va;
      }
      if (sortBy === "name-asc") return a.name.localeCompare(b.name, "fr");
      if (sortBy === "stock-desc") {
        return b.stock - a.stock || getUnit(b) - getUnit(a);
      }

      // Balanced Sommelier default: in-stock first, curated picks with healthy stock & approachable prices before 1-btl rarities
      const aInStock = a.stock > 0 ? 1 : 0;
      const bInStock = b.stock > 0 ? 1 : 0;
      if (aInStock !== bInStock) return bInStock - aInStock;

      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;

      const aHealthy = a.stock >= 6 ? 1 : 0;
      const bHealthy = b.stock >= 6 ? 1 : 0;
      if (aHealthy !== bHealthy) return bHealthy - aHealthy;

      return getUnit(a) - getUnit(b);
    });
  }, [activeWines, currentFilters, searchIndexMap, sortBy, vatMode]);

  const filterSignature = `${normalizedSearch}|${selectedColor}|${selectedCountry}|${selectedRegion}|${selectedAppellation}|${selectedFormat}|${vintageBucket}|${priceBucket}|${rareOnly}|${inStockOnly}|${sortBy}`;
  const prevFilterSigRef = useRef(filterSignature);

  useEffect(() => {
    if (prevFilterSigRef.current === filterSignature) {
      return;
    }
    prevFilterSigRef.current = filterSignature;
    if (skipNextPageResetRef.current) {
      skipNextPageResetRef.current = false;
      return;
    }
    setCurrentPage(1);
  }, [filterSignature]);

  const totalPages = previewLimit
    ? 1
    : Math.max(1, Math.ceil(filteredWines.length / ITEMS_PER_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = previewLimit ? 0 : (safePage - 1) * ITEMS_PER_PAGE;
  const endIndex = previewLimit
    ? Math.min(previewLimit, filteredWines.length)
    : Math.min(startIndex + ITEMS_PER_PAGE, filteredWines.length);

  const displayedWines = previewLimit
    ? filteredWines.slice(0, previewLimit)
    : filteredWines.slice(startIndex, endIndex);

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    if (clamped === safePage) return;
    setCurrentPage(clamped);
    catalogTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetAll = () => {
    setSearch("");
    setSelectedColor("all");
    setSelectedCountry("all");
    setSelectedRegion("all");
    setSelectedAppellation("all");
    setSelectedFormat("all");
    setVintageBucket("all");
    setPriceBucket("all");
    setRareOnly(false);
    setInStockOnly(false);
    setSortBy("featured");
    setCurrentPage(1);
  };

  const handleQuickAdd = (wine: WineEntry) => {
    const qtyInCart = cartQtyById.get(wine.id) ?? 0;
    if (wine.stock <= 0 || qtyInCart >= wine.stock) return;
    addItem(wineToProduct(wine));
    setAddedId(wine.id);
    setTimeout(() => setAddedId(null), 1400);
  };

  const rareFilterLabel =
    lang === "nl"
      ? "Zeldzaam (≤3 fl. / ≥ €100)"
      : lang === "en"
        ? "Rare Allocation (≤3 btl / ≥ €100)"
        : lang === "de"
          ? "Raritäten (≤3 Fl. / ≥ €100)"
          : "Allocation Rare (≤3 btl / ≥ €100)";

  const rareChipLabel =
    lang === "nl"
      ? "Zeldzaam · ≤3 fl. / ≥ €100"
      : lang === "en"
        ? "Rare · ≤3 btl / ≥ €100"
        : lang === "de"
          ? "Rarität · ≤3 Fl. / ≥ €100"
          : "Allocation Rare · ≤3 btl / ≥ €100";

  const maxStockLabel =
    lang === "nl"
      ? "Stock max"
      : lang === "en"
        ? "Max stock"
        : lang === "de"
          ? "Max. Bestand"
          : "Stock max";

  const sortOptions: { id: SortKey; label: string }[] = [
    { id: "featured", label: t.sortFeatured },
    { id: "price-asc", label: t.sortPriceAsc },
    { id: "price-desc", label: t.sortPriceDesc },
    { id: "vintage-desc", label: t.sortVintageDesc },
    { id: "vintage-asc", label: t.sortVintageAsc },
    {
      id: "stock-desc",
      label:
        lang === "nl"
          ? "Voorraad (hoog – laag)"
          : lang === "en"
            ? "Stock (high – low)"
            : lang === "de"
              ? "Bestand (absteigend)"
              : "Stock disponible",
    },
    {
      id: "name-asc",
      label:
        lang === "nl"
          ? "Domein (A – Z)"
          : lang === "en"
            ? "Estate (A – Z)"
            : lang === "de"
              ? "Weingut (A – Z)"
              : "Domaine (A – Z)",
    },
  ];

  const activeSortOption = sortOptions.find((s) => s.id === sortBy) || sortOptions[0];

  const labels = {
    regionBtn:
      lang === "nl"
        ? "Regio"
        : lang === "en"
          ? "Region"
          : lang === "de"
            ? "Region"
            : "Région",
    allRegionsLabel:
      lang === "de" ? "Alle Regionen" : t.allRegions,
    appellationBtn:
      lang === "nl"
        ? "Appellatie"
        : lang === "en"
          ? "Appellation"
          : lang === "de"
            ? "Appellation"
            : "Appellation",
    allAppellations:
      lang === "nl"
        ? "Alle appellaties"
        : lang === "en"
          ? "All appellations"
          : lang === "de"
            ? "Alle Appellationen"
            : "Toutes appellations",
    filterBtn:
      lang === "nl"
        ? "Filters"
        : lang === "en"
          ? "Filters"
          : lang === "de"
            ? "Filter"
            : "Filtres",
    colorGroup:
      lang === "nl"
        ? "Kleur"
        : lang === "en"
          ? "Color"
          : lang === "de"
            ? "Farbe"
            : "Couleur",
    formatGroup:
      lang === "nl"
        ? "Formaat"
        : lang === "en"
          ? "Bottle Size"
          : lang === "de"
            ? "Format"
            : "Format",
    vintageGroup:
      lang === "nl"
        ? "Jaargang"
        : lang === "en"
          ? "Vintage"
          : lang === "de"
            ? "Jahrgang"
            : "Millésime",
    budgetGroup:
      vatMode === "excl"
        ? lang === "nl"
          ? "Budget (Excl. BTW)"
          : lang === "en"
            ? "Budget (Excl. VAT)"
            : lang === "de"
              ? "Budget (Exkl. MwSt.)"
              : "Budget (HTVA)"
        : lang === "nl"
          ? "Budget (Incl. BTW)"
          : lang === "en"
            ? "Budget (Incl. VAT)"
            : lang === "de"
              ? "Budget (MwSt. inkl.)"
              : "Budget (TVAC)",
    specialGroup:
      lang === "nl"
        ? "Selectie"
        : lang === "en"
          ? "Curation"
          : lang === "de"
            ? "Auswahl"
            : "Sélection",
    countryGroup:
      lang === "nl"
        ? "Land"
        : lang === "en"
          ? "Country"
          : lang === "de"
            ? "Land"
            : "Pays",
    allCountries:
      lang === "nl"
        ? "Alle landen"
        : lang === "en"
          ? "All countries"
          : lang === "de"
            ? "Alle Länder"
            : "Tous pays",
    sortBtn:
      lang === "nl"
        ? "Sorteer"
        : lang === "en"
          ? "Sort"
          : lang === "de"
            ? "Sortieren"
            : "Trier",
  };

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
  const bottleUnit = lang === "de" ? "Fl." : "btl";
  const winesCountLabel =
    lang === "nl"
      ? "wijnen"
      : lang === "en"
        ? "wines"
        : lang === "de"
          ? "Weine"
          : "cuvées";
  const mobileListHeader =
    lang === "nl"
      ? "Wijnlijst"
      : lang === "en"
        ? "Wine List"
        : lang === "de"
          ? "Weinkarte"
          : "Carte des Vins";
  const quickAddLabel =
    lang === "nl"
      ? "Bestel"
      : lang === "en"
        ? "Add"
        : lang === "de"
          ? "In den Keller"
          : "Ajouter";
  const sortAriaLabel =
    lang === "nl"
      ? "Sorteren"
      : lang === "en"
        ? "Sort"
        : lang === "de"
          ? "Sortierung"
          : "Tri";
  const clearSearchLabel =
    lang === "nl"
      ? "Zoekopdracht wissen"
      : lang === "en"
        ? "Clear search"
        : lang === "de"
          ? "Suche löschen"
          : "Effacer la recherche";

  const syncedState: SyncedUrlState = useMemo(
    () => ({
      search,
      color: selectedColor,
      country: selectedCountry,
      region: selectedRegion,
      appellation: selectedAppellation,
      format: selectedFormat,
      vintage: vintageBucket,
      price: priceBucket,
      rareOnly,
      inStockOnly,
      sortBy,
      viewMode,
      page: safePage,
    }),
    [
      search,
      selectedColor,
      selectedCountry,
      selectedRegion,
      selectedAppellation,
      selectedFormat,
      vintageBucket,
      priceBucket,
      rareOnly,
      inStockOnly,
      sortBy,
      viewMode,
      safePage,
    ]
  );

  const pageTokens = buildPageTokens(safePage, totalPages);
  const prevLabel =
    lang === "nl"
      ? "Vorige"
      : lang === "en"
        ? "Previous"
        : lang === "de"
          ? "Zurück"
          : "Précédent";
  const nextLabel =
    lang === "nl"
      ? "Volgende"
      : lang === "en"
        ? "Next"
        : lang === "de"
          ? "Weiter"
          : "Suivant";
  const rangeSummaryLabel =
    filteredWines.length === 0
      ? `0 ${winesCountLabel}`
      : !previewLimit && totalPages > 1
        ? lang === "nl"
          ? `${startIndex + 1}–${endIndex} van ${filteredWines.length} ${winesCountLabel}`
          : lang === "en"
            ? `${startIndex + 1}–${endIndex} of ${filteredWines.length} ${winesCountLabel}`
            : lang === "de"
              ? `${startIndex + 1}–${endIndex} von ${filteredWines.length} ${winesCountLabel}`
              : `${startIndex + 1}–${endIndex} sur ${filteredWines.length} ${winesCountLabel}`
        : `${filteredWines.length} ${winesCountLabel}`;

  return (
    <div ref={catalogTopRef} className="w-full space-y-4 scroll-mt-28">
      {!isPreview && (
        <Suspense fallback={null}>
          <CatalogUrlSync state={syncedState} onApplyFromUrl={applyFromUrl} />
        </Suspense>
      )}

      {/* Compact Architectural Toolbar — Clean 2-Row Mobile Fit */}
      <div className="rounded-xl bg-white border border-[#5E1724]/12 shadow-[0_12px_32px_-16px_rgba(20,6,9,0.1)] p-2.5 sm:p-4 space-y-2 sm:space-y-3">
        <div className="flex flex-col xl:flex-row gap-2 sm:gap-2.5 items-stretch xl:items-center min-w-0">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#5E1724]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 pr-9 py-2 sm:py-2.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/15 text-base sm:text-sm text-[#190D10] placeholder:text-sm placeholder:text-[#66585B]/75 focus:outline-none focus:border-[#5E1724] transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label={clearSearchLabel}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#EFE6D8] hover:bg-[#E6DDD0] flex items-center justify-center text-[#190D10] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Balanced Responsive Control Bar */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
            {/* 1. Filters Drawer Trigger (always prominent on mobile, compact on desktop) */}
            <button
              onClick={() => {
                setFiltersOpen(!filtersOpen);
                setRegionOpen(false);
                setAppellationOpen(false);
                setSortOpen(false);
              }}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer shrink-0",
                filtersOpen || secondaryFiltersCount > 0
                  ? "bg-[#5E1724] text-white border-[#5E1724] shadow-xs"
                  : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/35"
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{labels.filterBtn}</span>
              {secondaryFiltersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[#C8A253] text-[#140609] text-[10px] font-black leading-none">
                  {secondaryFiltersCount}
                </span>
              )}
            </button>

            {/* 2. Region Selector Popover */}
            <div ref={regionRef} className="relative flex-1 sm:flex-none min-w-0">
              <button
                onClick={() => {
                  setRegionOpen(!regionOpen);
                  setAppellationOpen(false);
                  setSortOpen(false);
                }}
                className={cn(
                  "w-full sm:w-auto min-h-[42px] inline-flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer min-w-0",
                  selectedRegion !== "all"
                    ? "bg-[#3D0E17] text-[#DFC078] border-[#3D0E17]"
                    : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/35"
                )}
              >
                <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                  <MapPin className="w-3.5 h-3.5 shrink-0 opacity-80" />
                  <span className="truncate sm:max-w-[120px]">
                    {selectedRegion === "all" ? labels.regionBtn : selectedRegion}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 shrink-0 transition-transform",
                    regionOpen && "rotate-180"
                  )}
                />
              </button>

              {regionOpen && (
                <div className="absolute left-0 top-[calc(100%+6px)] w-64 max-w-[calc(100vw-2.5rem)] max-h-80 overflow-y-auto bg-white rounded-xl border border-[#5E1724]/15 shadow-lg p-1.5 z-50">
                  <button
                    onClick={() => {
                      handleSelectRegion("all");
                      setRegionOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left",
                      selectedRegion === "all"
                        ? "bg-[#5E1724]/10 text-[#5E1724] font-bold"
                        : "text-[#190D10] hover:bg-[#FAF6F0]"
                    )}
                  >
                    <span>{labels.allRegionsLabel}</span>
                    <span className="font-mono text-[11px] text-[#66585B]">
                      {facetCounts.allRegionsCount}
                    </span>
                  </button>

                  <div className="my-1 h-px bg-[#5E1724]/10" />

                  {WINE_REGIONS.map((reg) => {
                    const count = facetCounts.regions[reg] ?? 0;
                    const active = selectedRegion === reg;
                    return (
                      <button
                        key={reg}
                        disabled={count === 0 && !active}
                        onClick={() => {
                          handleSelectRegion(active ? "all" : reg);
                          setRegionOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left",
                          active
                            ? "bg-[#5E1724]/10 text-[#5E1724] font-bold cursor-pointer"
                            : count === 0
                              ? "text-[#66585B]/40 cursor-not-allowed"
                              : "text-[#190D10] hover:bg-[#FAF6F0] cursor-pointer"
                        )}
                      >
                        <span>{reg}</span>
                        <span className="font-mono text-[11px] opacity-75">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Appellation Selector Popover (inline sm+ / inside Filters on mobile) */}
            <div ref={appellationRef} className="relative hidden sm:block sm:flex-none min-w-0">
              <button
                onClick={() => {
                  setAppellationOpen(!appellationOpen);
                  setRegionOpen(false);
                  setSortOpen(false);
                }}
                className={cn(
                  "min-h-[42px] inline-flex items-center justify-between gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer min-w-0",
                  selectedAppellation !== "all"
                    ? "bg-[#3D0E17] text-[#DFC078] border-[#3D0E17]"
                    : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/35"
                )}
              >
                <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                  <Award className="w-3.5 h-3.5 shrink-0 opacity-80" />
                  <span className="truncate max-w-[130px]">
                    {selectedAppellation === "all"
                      ? labels.appellationBtn
                      : selectedAppellation}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 shrink-0 transition-transform",
                    appellationOpen && "rotate-180"
                  )}
                />
              </button>

              {appellationOpen && (
                <div className="absolute left-0 top-[calc(100%+6px)] w-72 max-h-80 overflow-y-auto bg-white rounded-xl border border-[#5E1724]/15 shadow-lg p-1.5 z-50">
                  <button
                    onClick={() => {
                      setSelectedAppellation("all");
                      setAppellationOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left",
                      selectedAppellation === "all"
                        ? "bg-[#5E1724]/10 text-[#5E1724] font-bold"
                        : "text-[#190D10] hover:bg-[#FAF6F0]"
                    )}
                  >
                    <span>{labels.allAppellations}</span>
                    <span className="font-mono text-[11px] text-[#66585B]">
                      {facetCounts.allAppellationsCount}
                    </span>
                  </button>

                  <div className="my-1 h-px bg-[#5E1724]/10" />

                  {visibleAppellations.map((app) => {
                    const count = facetCounts.appellations[app] ?? 0;
                    const active = selectedAppellation === app;
                    return (
                      <button
                        key={app}
                        disabled={count === 0 && !active}
                        onClick={() => {
                          setSelectedAppellation(active ? "all" : app);
                          setAppellationOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left",
                          active
                            ? "bg-[#5E1724]/10 text-[#5E1724] font-bold cursor-pointer"
                            : count === 0
                              ? "text-[#66585B]/40 cursor-not-allowed"
                              : "text-[#190D10] hover:bg-[#FAF6F0] cursor-pointer"
                        )}
                      >
                        <span className="truncate">{app}</span>
                        <span className="font-mono text-[11px] opacity-75 shrink-0">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 4. Sort Dropdown (compact single line alongside Filters + Region on mobile) */}
            <div ref={sortRef} className="relative flex-1 sm:flex-none min-w-0">
              <button
                onClick={() => {
                  setSortOpen(!sortOpen);
                  setRegionOpen(false);
                  setAppellationOpen(false);
                }}
                aria-label={sortAriaLabel}
                className={cn(
                  "w-full sm:w-auto min-h-[42px] inline-flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer min-w-0",
                  sortBy !== "featured"
                    ? "bg-[#3D0E17] text-[#DFC078] border-[#3D0E17]"
                    : "bg-[#FAF6F0] border-[#5E1724]/15 hover:border-[#5E1724]/35 text-[#190D10]"
                )}
              >
                <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                  <ArrowUpDown className="w-3.5 h-3.5 shrink-0 opacity-85" />
                  <span className="sm:hidden truncate">
                    {sortBy === "featured" ? labels.sortBtn : activeSortOption.label}
                  </span>
                  <span className="hidden sm:inline truncate">
                    {activeSortOption.label}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 shrink-0 opacity-70 transition-transform",
                    sortOpen && "rotate-180"
                  )}
                />
              </button>

              {sortOpen && (
                <div className="absolute right-0 top-[calc(100%+6px)] w-60 sm:w-64 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-[#5E1724]/15 shadow-lg p-1.5 z-50">
                  {sortOptions.map((opt) => {
                    const active = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setSortBy(opt.id);
                          setSortOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left",
                          active
                            ? "bg-[#5E1724]/10 text-[#5E1724] font-bold"
                            : "text-[#190D10] hover:bg-[#FAF6F0]"
                        )}
                      >
                        <span>{opt.label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#5E1724]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 5. Desktop-only VAT Toggle & View Switcher (available inside Filters drawer on mobile) */}
            <button
              onClick={toggleVatMode}
              className="hidden sm:inline-flex items-center justify-center min-h-[42px] px-3.5 py-2 rounded-lg border border-[#5E1724]/20 bg-[#FAF6F0] hover:bg-[#5E1724] hover:text-white text-[#5E1724] text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer shrink-0"
            >
              {vatMode === "incl" ? vatInclShort : vatExclShort}
            </button>

            <div className="hidden sm:flex items-center bg-[#EFE6D8] rounded-lg p-0.5 border border-[#5E1724]/10 shrink-0 min-h-[42px]">
              <button
                onClick={() => setViewMode("grid")}
                aria-label={t.viewGrid}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-bold transition-all cursor-pointer",
                  viewMode === "grid"
                    ? "bg-[#5E1724] text-white shadow-xs"
                    : "text-[#2A161B]/70 hover:text-[#5E1724]"
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{t.viewGrid}</span>
              </button>
              <button
                onClick={() => setViewMode("table")}
                aria-label={t.viewTable}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-bold transition-all cursor-pointer",
                  viewMode === "table"
                    ? "bg-[#5E1724] text-white shadow-xs"
                    : "text-[#2A161B]/70 hover:text-[#5E1724]"
                )}
              >
                <TableProperties className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{t.viewTable}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Structured Collapsible Facet Panel */}
        <AnimatePresence initial={false}>
          {filtersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="pt-3 border-t border-[#5E1724]/10 space-y-5">
                {/* Mobile quick VAT & View Mode (exact same h-10 height, concise labels) */}
                <div className="sm:hidden flex items-center justify-between gap-2 pb-3 border-b border-[#5E1724]/10">
                  <button
                    onClick={toggleVatMode}
                    className="h-10 inline-flex items-center justify-center px-3.5 rounded-lg border border-[#5E1724]/25 bg-[#FAF6F0] text-[#5E1724] text-xs font-extrabold uppercase tracking-wider cursor-pointer shrink-0"
                  >
                    {vatMode === "incl" ? vatInclShort : vatExclShort}
                  </button>

                  <div className="h-10 inline-flex items-center bg-[#EFE6D8] rounded-lg p-0.5 border border-[#5E1724]/10">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={cn(
                        "h-full inline-flex items-center gap-1.5 px-3 rounded-md text-xs font-bold cursor-pointer",
                        viewMode === "grid"
                          ? "bg-[#5E1724] text-white"
                          : "text-[#2A161B]/75"
                      )}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>
                        {lang === "nl"
                          ? "Kaarten"
                          : lang === "en"
                            ? "Cards"
                            : lang === "de"
                              ? "Karten"
                              : "Cartes"}
                      </span>
                    </button>
                    <button
                      onClick={() => setViewMode("table")}
                      className={cn(
                        "h-full inline-flex items-center gap-1.5 px-3 rounded-md text-xs font-bold cursor-pointer",
                        viewMode === "table"
                          ? "bg-[#5E1724] text-white"
                          : "text-[#2A161B]/75"
                      )}
                    >
                      <TableProperties className="w-3.5 h-3.5" />
                      <span>
                        {lang === "nl"
                          ? "Lijst"
                          : lang === "en"
                            ? "List"
                            : lang === "de"
                              ? "Liste"
                              : "Liste"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Mobile Appellation native select (16px font avoids iOS auto-zoom) */}
                <div className="sm:hidden space-y-1.5">
                  <label
                    htmlFor="mobile-appellation-select"
                    className="block text-[10.5px] font-black uppercase tracking-[0.18em] text-[#66585B]"
                  >
                    {labels.appellationBtn}
                  </label>
                  <WeVinoSelect
                    id="mobile-appellation-select"
                    value={selectedAppellation}
                    onChange={setSelectedAppellation}
                    options={[
                      {
                        value: "all",
                        label: labels.allAppellations,
                        hint: String(facetCounts.allAppellationsCount),
                      },
                      ...visibleAppellations.map((app) => ({
                        value: app,
                        label: app,
                        hint: String(facetCounts.appellations[app] ?? 0),
                      })),
                    ]}
                    triggerClassName="font-semibold"
                    menuClassName="w-full"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-5">
                  {/* 0. Country (sorted by bottle count descending: France, Italie, ...) */}
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-[0.18em] text-[#66585B]">
                      {labels.countryGroup}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {dynamicCountries.map((ctry) => {
                        const count = facetCounts.countries[ctry] ?? 0;
                        const active = selectedCountry === ctry;
                        return (
                          <button
                            key={ctry}
                            disabled={count === 0 && !active}
                            onClick={() => handleSelectCountry(active ? "all" : ctry)}
                            className={cn(
                              "min-h-[38px] px-3 py-2 rounded-lg text-xs font-bold transition-colors",
                              active
                                ? "bg-[#5E1724] text-white cursor-pointer"
                                : count === 0
                                  ? "bg-[#FAF6F0] text-[#66585B]/40 cursor-not-allowed"
                                  : "bg-[#FAF6F0] text-[#190D10] hover:bg-[#EFE6D8] cursor-pointer"
                            )}
                          >
                            {getLocalizedCountry(ctry, lang)} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 1. Color */}
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-[0.18em] text-[#66585B]">
                      {labels.colorGroup}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(["rouge", "blanc", "bulles", "liquoreux"] as WineColor[]).map((c) => {
                        const count = facetCounts.colors[c];
                        const active = selectedColor === c;
                        return (
                          <button
                            key={c}
                            disabled={count === 0 && !active}
                            onClick={() => setSelectedColor(active ? "all" : c)}
                            className={cn(
                              "min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors",
                              active
                                ? "bg-[#5E1724] text-white cursor-pointer"
                                : count === 0
                                  ? "bg-[#FAF6F0] text-[#66585B]/40 cursor-not-allowed"
                                  : "bg-[#FAF6F0] text-[#190D10] hover:bg-[#EFE6D8] cursor-pointer"
                            )}
                          >
                            <span className={cn("w-2 h-2 rounded-full", COLOR_DOT[c])} />
                            <span>{colorLabels[c]}</span>
                            <span className="font-mono text-[10px] opacity-75">({count})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Format */}
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-[0.18em] text-[#66585B]">
                      {labels.formatGroup}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {dynamicFormats.map((fmt) => {
                        const count = facetCounts.formats[fmt] ?? 0;
                        const active = selectedFormat === fmt;
                        return (
                          <button
                            key={fmt}
                            disabled={count === 0 && !active}
                            onClick={() => setSelectedFormat(active ? "all" : fmt)}
                            className={cn(
                              "min-h-[38px] px-3 py-2 rounded-lg text-xs font-mono font-bold transition-colors",
                              active
                                ? "bg-[#190D10] text-[#DFC078] cursor-pointer"
                                : count === 0
                                  ? "bg-[#FAF6F0] text-[#66585B]/40 cursor-not-allowed"
                                  : "bg-[#FAF6F0] text-[#190D10] hover:bg-[#EFE6D8] cursor-pointer"
                            )}
                          >
                            {fmt} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Vintage */}
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-[0.18em] text-[#66585B]">
                      {labels.vintageGroup}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: "nv", label: "NV" },
                          { id: "mature", label: "2008 – 2016" },
                          { id: "prime", label: "2017 – 2019" },
                          { id: "young", label: "2020 – 2023" },
                        ] as const
                      ).map((vo) => {
                        const count = facetCounts.vintages[vo.id];
                        const active = vintageBucket === vo.id;
                        return (
                          <button
                            key={vo.id}
                            disabled={count === 0 && !active}
                            onClick={() => setVintageBucket(active ? "all" : vo.id)}
                            className={cn(
                              "min-h-[38px] px-3 py-2 rounded-lg text-xs font-mono font-bold transition-colors",
                              active
                                ? "bg-[#190D10] text-[#DFC078] cursor-pointer"
                                : count === 0
                                  ? "bg-[#FAF6F0] text-[#66585B]/40 cursor-not-allowed"
                                  : "bg-[#FAF6F0] text-[#190D10] hover:bg-[#EFE6D8] cursor-pointer"
                            )}
                          >
                            {vo.label} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Budget */}
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-[0.18em] text-[#66585B]">
                      {labels.budgetGroup}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: "under25", label: "< €25" },
                          { id: "25to60", label: "€25 – €60" },
                          { id: "over60", label: "€60+" },
                        ] as const
                      ).map((pb) => {
                        const count = facetCounts.prices[pb.id];
                        const active = priceBucket === pb.id;
                        return (
                          <button
                            key={pb.id}
                            disabled={count === 0 && !active}
                            onClick={() => setPriceBucket(active ? "all" : pb.id)}
                            className={cn(
                              "min-h-[38px] px-3 py-2 rounded-lg text-xs font-mono font-bold transition-colors",
                              active
                                ? "bg-[#5E1724] text-white cursor-pointer"
                                : count === 0
                                  ? "bg-[#FAF6F0] text-[#66585B]/40 cursor-not-allowed"
                                  : "bg-[#FAF6F0] text-[#190D10] hover:bg-[#EFE6D8] cursor-pointer"
                            )}
                          >
                            {pb.label} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 5. In Stock (when applicable) & Rare Selection */}
                  <div className="space-y-2">
                    <p className="text-[10.5px] font-black uppercase tracking-[0.18em] text-[#66585B]">
                      {labels.specialGroup}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {hasOutOfStock && (
                        <button
                          disabled={facetCounts.inStockCount === 0 && !inStockOnly}
                          onClick={() => setInStockOnly(!inStockOnly)}
                          className={cn(
                            "min-h-[38px] px-3 py-2 rounded-lg text-xs font-bold transition-colors border text-left",
                            inStockOnly
                              ? "bg-[#176B4A] text-white border-[#176B4A] cursor-pointer"
                              : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:bg-[#EFE6D8] cursor-pointer"
                          )}
                        >
                          {t.inStockOnly} ({facetCounts.inStockCount})
                        </button>
                      )}

                      <button
                        disabled={facetCounts.rareCount === 0 && !rareOnly}
                        onClick={() => setRareOnly(!rareOnly)}
                        className={cn(
                          "min-h-[38px] px-3 py-2 rounded-lg text-xs font-extrabold transition-colors border text-left",
                          rareOnly
                            ? "bg-[#C8A253] text-[#140609] border-[#C8A253] cursor-pointer"
                            : facetCounts.rareCount === 0
                              ? "bg-[#FAF6F0] text-[#66585B]/40 border-transparent cursor-not-allowed"
                              : "bg-[#FAF6F0] text-[#5E1724] border-[#C8A253]/50 hover:bg-[#C8A253]/15 cursor-pointer"
                        )}
                      >
                        {rareFilterLabel} ({facetCounts.rareCount})
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile Apply / Reset Footer so user never has to scroll back up */}
                <div className="sm:hidden pt-3 border-t border-[#5E1724]/10 flex items-center gap-2">
                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      onClick={resetAll}
                      className="h-11 px-4 rounded-lg border border-[#5E1724]/20 text-xs font-bold text-[#5E1724] cursor-pointer shrink-0"
                    >
                      {t.resetFilters}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(false)}
                    className="flex-1 h-11 px-4 rounded-lg bg-[#5E1724] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    {lang === "nl"
                      ? `Bekijk ${filteredWines.length} ${winesCountLabel}`
                      : lang === "en"
                        ? `Show ${filteredWines.length} ${winesCountLabel}`
                        : lang === "de"
                          ? `${filteredWines.length} ${winesCountLabel} anzeigen`
                          : `Voir ${filteredWines.length} ${winesCountLabel}`}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active Filter Summary + Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-[#66585B] mr-1">
            {rangeSummaryLabel}
          </span>

          {selectedCountry !== "all" && (
            <button
              onClick={() => handleSelectCountry("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5E1724] text-white text-[11px] font-bold cursor-pointer"
            >
              <span>{getLocalizedCountry(selectedCountry, lang)}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedRegion !== "all" && (
            <button
              onClick={() => handleSelectRegion("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3D0E17] text-[#DFC078] text-[11px] font-bold cursor-pointer"
            >
              <span>{selectedRegion}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedAppellation !== "all" && (
            <button
              onClick={() => setSelectedAppellation("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3D0E17] text-[#DFC078] text-[11px] font-bold cursor-pointer"
            >
              <span>{selectedAppellation}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              onClick={() => setInStockOnly(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#176B4A] text-white text-[11px] font-bold cursor-pointer"
            >
              <span>{t.inStockOnly}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedFormat !== "all" && (
            <button
              onClick={() => setSelectedFormat("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#190D10] text-[#DFC078] text-[11px] font-mono font-bold cursor-pointer"
            >
              <span>{selectedFormat}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedColor !== "all" && (
            <button
              onClick={() => setSelectedColor("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5E1724] text-white text-[11px] font-bold cursor-pointer"
            >
              <span>{colorLabels[selectedColor]}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {vintageBucket !== "all" && (
            <button
              onClick={() => setVintageBucket("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#190D10] text-[#DFC078] text-[11px] font-mono font-bold cursor-pointer"
            >
              <span>
                {vintageBucket === "nv"
                  ? "NV"
                  : vintageBucket === "mature"
                    ? "2008–2016"
                    : vintageBucket === "prime"
                      ? "2017–2019"
                      : "2020–2023"}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
          {priceBucket !== "all" && (
            <button
              onClick={() => setPriceBucket("all")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#5E1724] text-white text-[11px] font-mono font-bold cursor-pointer"
            >
              <span>
                {priceBucket === "under25"
                  ? "< €25"
                  : priceBucket === "25to60"
                    ? "€25–€60"
                    : "€60+"}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
          {rareOnly && (
            <button
              onClick={() => setRareOnly(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#C8A253] text-[#140609] text-[11px] font-extrabold cursor-pointer"
            >
              <span>{rareChipLabel}</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {(search || activeFiltersCount > 0) && (
          <button
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E1724] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetFilters}</span>
          </button>
        )}
      </div>

      {/* Results */}
      {displayedWines.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#5E1724]/12 p-12 text-center space-y-4">
          <Wine className="w-10 h-10 text-[#5E1724]/40 mx-auto" />
          <p className="font-editorial text-2xl font-bold text-[#190D10]">{t.noResults}</p>
          <button
            onClick={resetAll}
            className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#5E1724] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 items-stretch">
          {displayedWines.map((wine, idx) => (
            <ProductCard key={wine.id} product={wineToProduct(wine)} priority={idx < 4} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-white border border-[#5E1724]/15 shadow-[0_14px_45px_-16px_rgba(20,6,9,0.12)] overflow-hidden">
          {/* Mobile Purpose-Built Sommelier Ledger (Zero Horizontal Scroll / Zero Clipping) */}
          <div className="md:hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#140609] text-[#DFC078] text-[10px] font-black uppercase tracking-[0.18em]">
              <span>{mobileListHeader}</span>
              <span className="font-mono">
                {vatMode === "incl" ? t.inclVatLabel : vatExclShort}
              </span>
            </div>

            <div className="divide-y divide-[#5E1724]/10">
              {displayedWines.map((wine) => {
                const displayPrice =
                  vatMode === "incl" ? wine.priceInclVat : wine.priceExclVat;
                const isAdded = addedId === wine.id;
                const inCart = cartQtyById.get(wine.id) ?? 0;
                const outOfStock = wine.stock <= 0;
                const atLimit = !outOfStock && inCart >= wine.stock;
                const addDisabled = outOfStock || atLimit;

                return (
                  <div
                    key={wine.id}
                    className="px-3.5 py-3 flex items-center justify-between gap-3 hover:bg-[#FAF6F0]/70 transition-colors"
                  >
                    {/* Left: Color dot + Concise 2-line Wine & Metadata */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={cn(
                            "w-2 h-2 rounded-full shrink-0",
                            COLOR_DOT[wine.color]
                          )}
                        />
                        <Link
                          href={`/product/${wine.slug}`}
                          className="font-editorial text-[16px] font-bold text-[#190D10] hover:text-[#5E1724] transition-colors truncate leading-snug"
                        >
                          {wine.name}
                        </Link>
                      </div>
                      <p className="text-[11px] text-[#4A3D40] truncate pl-4 mt-0.5">
                        <span className="font-mono font-bold text-[#5E1724]">
                          {wine.vintage}
                        </span>
                        {" · "}
                        {wine.appellation}
                        {wine.format.includes("Magnum") ? ` · ${wine.format}` : ""}
                        {" · "}
                        <span
                          className={
                            outOfStock
                              ? "text-zinc-500 font-semibold"
                              : wine.stock <= 3
                                ? "text-[#8E4B10] font-semibold"
                                : ""
                          }
                        >
                          {outOfStock ? t.outOfStock : `${wine.stock} ${bottleUnit}`}
                        </span>
                      </p>
                    </div>

                    {/* Right: Price + Compact 1-Tap Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-sm font-black text-[#190D10] whitespace-nowrap mr-1">
                        {formatRawPrice(displayPrice)}
                      </span>

                      <button
                        onClick={() => handleQuickAdd(wine)}
                        disabled={addDisabled}
                        aria-label={atLimit ? maxStockLabel : outOfStock ? t.outOfStock : t.addToCart}
                        title={atLimit ? maxStockLabel : outOfStock ? t.outOfStock : t.addToCart}
                        className={cn(
                          "w-9 h-9 rounded-xl transition-all inline-flex items-center justify-center shrink-0",
                          addDisabled
                            ? "bg-zinc-200 text-zinc-500 cursor-not-allowed"
                            : isAdded
                              ? "bg-[#176B4A] text-white cursor-pointer"
                              : "bg-[#5E1724] hover:bg-[#3D0E17] text-white cursor-pointer"
                        )}
                      >
                        {isAdded ? (
                          <Check className="w-4 h-4" />
                        ) : atLimit ? (
                          <span className="text-[9px] font-black uppercase">Max</span>
                        ) : (
                          <ShoppingBag className="w-4 h-4 text-[#DFC078]" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop Architectural Sommelier Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#140609] text-[#DFC078] text-[10px] font-black uppercase tracking-[0.2em]">
                  <th className="py-4 px-6">{t.colWine}</th>
                  <th className="py-4 px-3">{t.colRegion}</th>
                  <th className="py-4 px-3 text-center">{t.colVintage}</th>
                  <th className="py-4 px-3 text-right">{t.colPrice}</th>
                  <th className="py-4 px-3 text-center">{t.colStock}</th>
                  <th className="py-4 px-6 text-right">{t.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#5E1724]/10 text-sm">
                {displayedWines.map((wine) => {
                  const displayPrice =
                    vatMode === "incl" ? wine.priceInclVat : wine.priceExclVat;
                  const isAdded = addedId === wine.id;
                  const inCart = cartQtyById.get(wine.id) ?? 0;
                  const outOfStock = wine.stock <= 0;
                  const atLimit = !outOfStock && inCart >= wine.stock;
                  const addDisabled = outOfStock || atLimit;

                  return (
                    <tr
                      key={wine.id}
                      className="hover:bg-[#FAF6F0]/90 transition-colors group"
                    >
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "w-2.5 h-2.5 rounded-full shrink-0",
                              COLOR_DOT[wine.color]
                            )}
                            title={colorLabels[wine.color]}
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/product/${wine.slug}`}
                              className="font-editorial text-lg font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors block leading-snug"
                            >
                              {wine.name}
                            </Link>
                            <span className="text-[10.5px] text-[#66585B] block">
                              {wine.grapes} · {wine.format}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="text-xs font-bold text-[#190D10] block">
                          {wine.appellation}
                        </span>
                        <span className="text-[11px] text-[#66585B]">{wine.region}</span>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <span className="font-mono text-xs font-black text-[#5E1724] bg-[#5E1724]/8 px-2 py-1 rounded-md">
                          {wine.vintage}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <span className="font-mono text-base font-black text-[#190D10] block">
                          {formatRawPrice(displayPrice)}
                        </span>
                        <span className="text-[9.5px] font-bold uppercase text-[#66585B]">
                          {vatMode === "incl"
                            ? `${formatRawPrice(wine.priceExclVat)} ${vatExclShort}`
                            : `${formatRawPrice(wine.priceInclVat)} ${vatInclShort}`}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        {outOfStock ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-zinc-100 text-zinc-600 border border-zinc-300">
                            {t.outOfStock}
                          </span>
                        ) : wine.stock <= 3 ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300/60">
                            {wine.stock} {bottleUnit} · {t.lastCase}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-[#176B4A] border border-emerald-200">
                            {wine.stock} {t.bottlesLeft}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleQuickAdd(wine)}
                            disabled={addDisabled}
                            title={atLimit ? maxStockLabel : outOfStock ? t.outOfStock : t.addToCart}
                            className={cn(
                              "h-9 px-3.5 rounded-xl text-xs font-semibold tracking-tight transition-all inline-flex items-center gap-1.5",
                              addDisabled
                                ? "bg-zinc-200 text-zinc-600 cursor-not-allowed"
                                : isAdded
                                  ? "bg-[#176B4A] text-white cursor-pointer"
                                  : "bg-[#5E1724] hover:bg-[#3D0E17] text-white cursor-pointer"
                            )}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{t.added}</span>
                              </>
                            ) : outOfStock ? (
                              <span>{t.outOfStock}</span>
                            ) : atLimit ? (
                              <span>{maxStockLabel}</span>
                            ) : (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5 text-[#DFC078]" />
                                <span>{quickAddLabel}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Unified Single-Row Accessible Catalog Pagination */}
      {!previewLimit && totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="pt-6 mt-2 border-t border-[#5E1724]/12 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <p className="text-xs font-semibold text-[#5B4D50]">
            {rangeSummaryLabel}
          </p>

          <div className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center bg-white border border-[#5E1724]/15 rounded-xl p-1 gap-1 shadow-2xs">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              aria-label={prevLabel}
              className={cn(
                "h-11 min-w-[44px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0",
                safePage <= 1
                  ? "text-[#66585B]/35 cursor-not-allowed"
                  : "text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724] cursor-pointer"
              )}
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{prevLabel}</span>
            </button>

            <div className="h-5 w-px bg-[#5E1724]/10 shrink-0" aria-hidden="true" />

            <div className="flex items-center justify-center gap-1 min-w-0">
              {pageTokens.map((tok, idx) =>
                tok === "dots" ? (
                  <span
                    key={`dots-${idx}`}
                    className="w-7 h-11 inline-flex items-center justify-center text-sm font-bold text-[#66585B]"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={tok}
                    type="button"
                    aria-current={tok === safePage ? "page" : undefined}
                    onClick={() => handlePageChange(tok)}
                    className={cn(
                      "min-w-[40px] sm:min-w-[42px] h-11 px-2 rounded-lg font-mono text-sm font-bold transition-colors cursor-pointer",
                      tok === safePage
                        ? "bg-[#5E1724] text-white"
                        : "text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724]"
                    )}
                  >
                    {tok}
                  </button>
                )
              )}
            </div>

            <div className="h-5 w-px bg-[#5E1724]/10 shrink-0" aria-hidden="true" />

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              aria-label={nextLabel}
              className={cn(
                "h-11 min-w-[44px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0",
                safePage >= totalPages
                  ? "text-[#66585B]/35 cursor-not-allowed"
                  : "text-[#190D10] hover:bg-[#FAF6F0] hover:text-[#5E1724] cursor-pointer"
              )}
            >
              <span className="hidden sm:inline">{nextLabel}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
