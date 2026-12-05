import type { Product } from "@/lib/api";
import { getProductPrice } from "@/utils/pricing";
import { WEVINO_BLOG_POSTS, type WeVinoBlogPost } from "./wevino-blog";

export type RecLocale = "fr" | "nl" | "en" | "de";

export interface SmartWineRecommendation {
  product: Product;
  reason: Record<RecLocale, string>;
}

function normalizeProducer(p: Product): string {
  const raw = String(p.metadata?.producer || p.brand || "").trim().toLowerCase();
  return raw.replace(/[^a-z0-9]/g, "");
}

function normalizeCuvéeBase(p: Product): string {
  const name =
    typeof p.name === "object" && p.name !== null
      ? p.name.fr || p.name.en || ""
      : String(p.name || "");
  return name
    .replace(/\b(19|20)\d{2}\b|\bNV\b/gi, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function isComplementaryRegion(r1: string, r2: string, color: string): boolean {
  if (color === "bulles" || color === "blanc") {
    const mineralWhites = ["Champagne", "Bourgogne", "Loire"];
    return mineralWhites.includes(r1) && mineralWhites.includes(r2);
  }
  const structuredReds = ["Bordeaux", "Rhône", "Italie", "Sud de la France"];
  return structuredReds.includes(r1) && structuredReds.includes(r2);
}

export function getSmartWineRecommendations(
  current: Product,
  allProducts: Product[],
  limit = 4
): SmartWineRecommendation[] {
  const meta = current.metadata || {};
  const curColor = String(meta.color || "rouge");
  const curRegion = String(meta.region || current.category || "");
  const curAppellation = String(meta.appellation || "");
  const curPrice = getProductPrice(current.price, "EUR");
  const curProfile = meta.profile || { body: 4, tannins: 3, acidity: 3, complexity: 4 };
  const curBase = normalizeCuvéeBase(current);
  const curProducer = normalizeProducer(current);

  const candidates = allProducts.filter((p) => {
    if (p.slug === current.slug) return false;
    if ((p.stock_quantity ?? 0) <= 0) return false;
    // Exclude sibling vintages of the exact same wine (already in vintage switcher)
    if (normalizeCuvéeBase(p) === curBase) return false;
    return true;
  });

  const scored = candidates.map((p) => {
    const pMeta = p.metadata || {};
    const pColor = String(pMeta.color || "rouge");
    const pRegion = String(pMeta.region || p.category || "");
    const pAppellation = String(pMeta.appellation || "");
    const pPrice = getProductPrice(p.price, "EUR");
    const pProfile = pMeta.profile || { body: 4, tannins: 3, acidity: 3, complexity: 4 };

    let score = 0;

    // Color affinity
    if (pColor === curColor) {
      score += 45;
    } else if (curColor === "bulles" && pColor === "blanc") {
      score += 28;
    } else if (curColor === "liquoreux" && (pColor === "blanc" || pColor === "bulles")) {
      score += 22;
    }

    // Region & appellation affinity
    if (pAppellation && curAppellation && pAppellation === curAppellation) {
      score += 22;
    } else if (pRegion && curRegion && pRegion === curRegion) {
      score += 18;
    } else if (isComplementaryRegion(curRegion, pRegion, curColor)) {
      score += 10;
    }

    // Sensory profile proximity
    const dist =
      Math.abs((curProfile.body ?? 3) - (pProfile.body ?? 3)) +
      Math.abs((curProfile.tannins ?? 3) - (pProfile.tannins ?? 3)) +
      Math.abs((curProfile.acidity ?? 3) - (pProfile.acidity ?? 3)) +
      Math.abs((curProfile.complexity ?? 4) - (pProfile.complexity ?? 4));
    score += Math.max(0, 14 - dist * 2);

    // Price tier similarity
    if (curPrice > 0 && pPrice > 0) {
      const ratio = pPrice / curPrice;
      if (ratio >= 0.55 && ratio <= 1.75) {
        score += 14;
      } else if (ratio >= 0.35 && ratio <= 2.4) {
        score += 6;
      }
    }

    if (pMeta.featured) score += 5;

    // Build honest, factual 1-line Sommelier reason
    let reason: Record<RecLocale, string>;
    if (pAppellation && pAppellation === curAppellation && pColor === curColor) {
      reason = {
        fr: `Même appellation · ${pAppellation}`,
        nl: `Zelfde appellatie · ${pAppellation}`,
        en: `Same appellation · ${pAppellation}`,
        de: `Gleiche Appellation · ${pAppellation}`,
      };
    } else if (pRegion === curRegion && pColor === curColor) {
      reason = {
        fr: `Autre terroir de ${pRegion} · ${pAppellation}`,
        nl: `Ander terroir uit ${pRegion} · ${pAppellation}`,
        en: `Another ${pRegion} terroir · ${pAppellation}`,
        de: `Weiteres ${pRegion}-Terroir · ${pAppellation}`,
      };
    } else if (curColor === "bulles" && pColor === "blanc") {
      reason = {
        fr: `Même fraîcheur minérale · ${pAppellation}`,
        nl: `Zelfde minerale frisheid · ${pAppellation}`,
        en: `Similar mineral freshness · ${pAppellation}`,
        de: `Ähnliche mineralische Frische · ${pAppellation}`,
      };
    } else if (pColor === "blanc") {
      reason = {
        fr: `Même tension & équilibre · ${pRegion}`,
        nl: `Zelfde spanning & balans · ${pRegion}`,
        en: `Similar tension & balance · ${pRegion}`,
        de: `Ähnliche Spannung & Balance · ${pRegion}`,
      };
    } else {
      reason = {
        fr: `Même structure & garde · ${pRegion}`,
        nl: `Zelfde structuur & bewaarpotentieel · ${pRegion}`,
        en: `Similar structure & ageing · ${pRegion}`,
        de: `Ähnliche Struktur & Reife · ${pRegion}`,
      };
    }

    return { product: p, score, reason, producer: normalizeProducer(p) };
  });

  scored.sort((a, b) => b.score - a.score);

  const picked: SmartWineRecommendation[] = [];
  const usedProducers = new Set<string>(curProducer ? [curProducer] : []);

  // First pass: distinct producers for true discovery
  for (const item of scored) {
    if (picked.length >= limit) break;
    if (item.producer && usedProducers.has(item.producer)) continue;
    if (item.producer) usedProducers.add(item.producer);
    picked.push({ product: item.product, reason: item.reason });
  }

  // Second pass fallback if needed
  if (picked.length < limit) {
    const pickedSlugs = new Set(picked.map((x) => x.product.slug));
    for (const item of scored) {
      if (picked.length >= limit) break;
      if (pickedSlugs.has(item.product.slug)) continue;
      picked.push({ product: item.product, reason: item.reason });
    }
  }

  return picked;
}

export function getRelatedJournalArticles(
  current: Product,
  limit = 2
): WeVinoBlogPost[] {
  const meta = current.metadata || {};
  const curRegion = String(meta.region || current.category || "").toLowerCase();
  const curAppellation = String(meta.appellation || "").toLowerCase();
  const curColor = String(meta.color || "rouge");
  const curVintage = Number(meta.vintage);
  const isAged = Number.isFinite(curVintage) && curVintage <= 2016;

  const scored = WEVINO_BLOG_POSTS.map((post) => {
    let score = 0;
    const tag = post.regionTag.toLowerCase();
    const titleFr = post.title.fr.toLowerCase();
    const slug = post.slug.toLowerCase();

    if (post.featuredSlugs.includes(current.slug)) score += 100;
    if (curRegion && (tag.includes(curRegion) || titleFr.includes(curRegion) || slug.includes(curRegion))) {
      score += 40;
    }
    if (curAppellation && (tag.includes(curAppellation) || titleFr.includes(curAppellation))) {
      score += 30;
    }
    if (curColor === "bulles" && (slug.includes("champagne") || titleFr.includes("champagne"))) {
      score += 50;
    }
    if (isAged && (slug.includes("carafer") || slug.includes("cave") || post.category === "service")) {
      score += 20;
    }
    if (post.category === "accords") score += 6;
    if (post.category === "service") score += 4;

    return { post, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.post);
}
