import { unstable_cache } from "next/cache";
import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase-admin";
import {
  WEVINO_WINES,
  type WineColor,
  type WineEntry,
  type WineRegion,
} from "@/lib/data/wines";
import { isRealWineImage, PLACEHOLDER_BOTTLE_IMAGE } from "@/lib/data/wine-media";
import {
  WEVINO_BLOG_POSTS,
  type BlogCategoryKey,
  type WeVinoBlogPost,
} from "@/lib/data/wevino-blog";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import { calcReadTime } from "@/lib/blog-utils";

const VALID_COLORS = new Set<WineColor>(["rouge", "blanc", "bulles", "liquoreux"]);
const VALID_BLOG_CATS = new Set<BlogCategoryKey>([
  "terroirs",
  "service",
  "accords",
  "horeca",
]);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseJsonObject(val: unknown): Record<string, any> {
  if (!val) return {};
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return parsed && typeof parsed === "object" ? (parsed as Record<string, any>) : {};
    } catch {
      return {};
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return typeof val === "object" ? (val as Record<string, any>) : {};
}

export function mapDbProductToWineEntry(row: Record<string, unknown>): WineEntry | null {
  if (!row || !row.slug) return null;
  const meta = parseJsonObject(row.metadata);
  const specs = parseJsonObject(row.specs_summary);
  const nameObj = parseJsonObject(row.name);

  const staticMatch = WEVINO_WINES.find((w) => w.slug === row.slug);

  const vintageRaw = meta.vintage ?? specs.vintage ?? staticMatch?.vintage ?? "NV";
  const vintage: number | "NV" =
    vintageRaw === "NV" || vintageRaw === ""
      ? "NV"
      : Number.isFinite(Number(vintageRaw))
      ? Number(vintageRaw)
      : "NV";

  const priceIncl =
    row.price_numeric !== undefined && row.price_numeric !== null
      ? Number(row.price_numeric)
      : staticMatch?.priceInclVat ?? 0;

  const priceExcl =
    meta.price_excl_vat !== undefined && meta.price_excl_vat !== null
      ? Number(meta.price_excl_vat)
      : Number((priceIncl / 1.21).toFixed(2));

  const rawColor = String(
    meta.color || specs.color || staticMatch?.color || "rouge"
  ).toLowerCase() as WineColor;
  const color: WineColor = VALID_COLORS.has(rawColor) ? rawColor : "rouge";

  const region = (meta.region ||
    specs.region ||
    staticMatch?.region ||
    "Bordeaux") as WineRegion;

  const rawDisplayName =
    meta.display_name ||
    staticMatch?.name ||
    nameObj.fr ||
    nameObj.nl ||
    nameObj.en ||
    nameObj.de ||
    (typeof row.name === "string" ? row.name : row.slug);

  // Strip trailing " 2020" / " NV" if display_name wasn't stored separately
  const cleanWineName =
    meta.display_name || staticMatch?.name
      ? String(meta.display_name || staticMatch?.name)
      : String(rawDisplayName).replace(/\s+(19|20)\d{2}$/, "").replace(/\s+NV$/, "").trim();

  const defaultNotes = staticMatch?.tastingNotes || {
    fr: String(parseJsonObject(row.description).fr || ""),
    nl: String(parseJsonObject(row.description).nl || parseJsonObject(row.description).fr || ""),
    en: String(parseJsonObject(row.description).en || parseJsonObject(row.description).fr || ""),
    de: String(parseJsonObject(row.description).de || parseJsonObject(row.description).fr || ""),
  };

  const tastingNotes = meta.tasting_notes || defaultNotes;
  const pairings = meta.pairings ||
    staticMatch?.pairings || {
      fr: "Gastronomie fine et viandes choisies.",
      nl: "Verfijnde gastronomie en uitgekozen gerechten.",
      en: "Fine dining and cellar pairings.",
      de: "Gehobene Gastronomie und feine Küche.",
    };

  return {
    id: String(row.id || meta.source_id || row.slug),
    slug: String(row.slug),
    name: cleanWineName,
    producer: String(
      row.brand || meta.producer || staticMatch?.producer || "WeVino Selection"
    ),
    vintage,
    region,
    appellation: String(
      meta.appellation || specs.appellation || staticMatch?.appellation || region
    ),
    country: String(meta.country || specs.country || staticMatch?.country || "France"),
    color,
    format: String(meta.format || specs.format || staticMatch?.format || "75 cl"),
    stock: Number.isFinite(Number(row.stock_quantity))
      ? Number(row.stock_quantity)
      : staticMatch?.stock ?? 0,
    priceExclVat: Number(priceExcl.toFixed(2)),
    priceInclVat: Number(priceIncl.toFixed(2)),
    grapes: String(meta.grapes || specs.grapes || staticMatch?.grapes || "Assemblage"),
    drinkingWindow: String(
      meta.drinking_window ||
        specs.drinking_window ||
        staticMatch?.drinkingWindow ||
        "2025 – 2032"
    ),
    servingTemp: String(
      meta.serving_temp ||
        specs.serving_temp ||
        staticMatch?.servingTemp ||
        "16 – 17 °C"
    ),
    isRare: Boolean(meta.is_rare ?? staticMatch?.isRare ?? priceIncl >= 90),
    featured: Boolean(meta.featured ?? staticMatch?.featured ?? false),
    abv: meta.abv ?? staticMatch?.abv,
    closure: meta.closure ?? staticMatch?.closure,
    certification: meta.certification ?? staticMatch?.certification,
    elevage: meta.elevage ?? staticMatch?.elevage,
    decanting: meta.decanting ?? staticMatch?.decanting,
    owcAvailable: meta.owc_available ?? staticMatch?.owcAvailable,
    condition: meta.condition ?? staticMatch?.condition,
    criticScores: meta.critic_scores ?? staticMatch?.criticScores,
    image: isRealWineImage(typeof row.main_image === "string" ? row.main_image : null)
      ? String(row.main_image)
      : staticMatch?.image || PLACEHOLDER_BOTTLE_IMAGE,
    images:
      Array.isArray(row.images) && row.images.some((x: unknown) => isRealWineImage(String(x)))
        ? (row.images as string[]).filter((x) => isRealWineImage(x))
        : staticMatch?.images || [PLACEHOLDER_BOTTLE_IMAGE],
    eLabel: meta.e_label ?? staticMatch?.eLabel,
    tastingNotes: {
      fr: tastingNotes.fr || defaultNotes.fr,
      nl: tastingNotes.nl || tastingNotes.fr || defaultNotes.nl,
      en: tastingNotes.en || tastingNotes.fr || defaultNotes.en,
      de: tastingNotes.de || tastingNotes.fr || defaultNotes.de,
    },
    pairings: {
      fr: pairings.fr || "",
      nl: pairings.nl || pairings.fr || "",
      en: pairings.en || pairings.fr || "",
      de: pairings.de || pairings.fr || "",
    },
    profile: meta.profile ||
      staticMatch?.profile || {
        body: 4,
        tannins: color === "rouge" ? 4 : 1,
        acidity: 4,
        complexity: 4,
      },
  };
}

const getCachedWeVinoWines = unstable_cache(
  async (): Promise<WineEntry[]> => {
    if (!isSupabaseAdminConfigured) {
      return WEVINO_WINES;
    }
    try {
      const { data, error } = await supabaseAdmin
        .from("products")
        .select(
          "id, slug, name, brand, price_numeric, description, main_image, images, stock_quantity, is_active, badge, specs_summary, metadata"
        )
        .eq("is_active", true)
        .order("created_at", { ascending: true })
        .limit(1000);

      if (error || !data || data.length === 0) {
        if (error) {
          console.warn("[wevino-catalog] Falling back to static WEVINO_WINES:", error.message);
        }
        return WEVINO_WINES;
      }

      const mapped = data
        .map(mapDbProductToWineEntry)
        .filter((w): w is WineEntry => Boolean(w && w.priceInclVat > 0));

      return mapped.length > 0 ? mapped : WEVINO_WINES;
    } catch {
      return WEVINO_WINES;
    }
  },
  ["wevino-live-wines-v2"],
  {
    revalidate: 86400, // 24h; invalidated immediately via revalidateTag/updateTag('products')
    tags: ["products"],
  }
);

export async function getWeVinoWinesServer(): Promise<WineEntry[]> {
  return getCachedWeVinoWines();
}

export async function getWeVinoWineBySlugServer(
  slug: string
): Promise<WineEntry | undefined> {
  const wines = await getWeVinoWinesServer();
  return wines.find((w) => w.slug === slug);
}

export async function getWeVinoSiblingVintagesServer(
  slug: string
): Promise<WineEntry[]> {
  const wines = await getWeVinoWinesServer();
  const current = wines.find((w) => w.slug === slug);
  if (!current) return [];
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const key = `${normalize(current.name)}-${normalize(current.appellation)}`;
  return wines
    .filter((w) => `${normalize(w.name)}-${normalize(w.appellation)}` === key)
    .sort((a, b) => {
      const va = a.vintage === "NV" ? 0 : a.vintage;
      const vb = b.vintage === "NV" ? 0 : b.vintage;
      return vb - va;
    });
}

function mapDbArticleToWeVinoPost(row: Record<string, unknown>): WeVinoBlogPost {
  const trans = parseJsonObject(row.translations);
  const rec = parseJsonObject(row.recommended_slugs);
  const pick = (lang: WeVinoLang, field: "title" | "excerpt" | "content", fallback: string) => {
    const t = trans[lang];
    if (t && typeof t[field] === "string" && t[field].trim()) return t[field];
    const frT = trans.fr;
    if (frT && typeof frT[field] === "string" && frT[field].trim()) return frT[field];
    return fallback;
  };

  const rawDate = row.published_at
    ? String(row.published_at).slice(0, 10)
    : row.created_at
    ? String(row.created_at).slice(0, 10)
    : "2026-11-25";

  const [y, m, d] = rawDate.split("-");
  const formattedDate = y && m && d ? `${d}/${m}/${y}` : rawDate;

  const rawCat = String(row.category || "terroirs").toLowerCase() as BlogCategoryKey;
  const category: BlogCategoryKey = VALID_BLOG_CATS.has(rawCat) ? rawCat : "terroirs";

  const baseTitle = String(row.title || "");
  const baseExcerpt = String(row.excerpt || "");
  const baseContent = String(row.content || "");

  return {
    slug: String(row.slug),
    category,
    date: formattedDate,
    rawDate,
    regionTag: String(row.region_tag || "Bordeaux"),
    featuredSlugs: Array.isArray(rec.featuredSlugs)
      ? rec.featuredSlugs
      : row.wine_slug
      ? [String(row.wine_slug)]
      : [],
    relatedSlugs: Array.isArray(rec.relatedSlugs) ? rec.relatedSlugs : [],
    title: {
      fr: pick("fr", "title", baseTitle),
      nl: pick("nl", "title", baseTitle),
      en: pick("en", "title", baseTitle),
      de: pick("de", "title", baseTitle),
    },
    excerpt: {
      fr: pick("fr", "excerpt", baseExcerpt),
      nl: pick("nl", "excerpt", baseExcerpt),
      en: pick("en", "excerpt", baseExcerpt),
      de: pick("de", "excerpt", baseExcerpt),
    },
    content: {
      fr: pick("fr", "content", baseContent),
      nl: pick("nl", "content", baseContent),
      en: pick("en", "content", baseContent),
      de: pick("de", "content", baseContent),
    },
  };
}

const getCachedWeVinoBlogPosts = unstable_cache(
  async (): Promise<WeVinoBlogPost[]> => {
    if (!isSupabaseAdminConfigured) {
      return WEVINO_BLOG_POSTS;
    }
    try {
      const { data, error } = await supabaseAdmin
        .from("articles")
        .select(
          "id, slug, title, excerpt, content, translations, category, region_tag, published_at, wine_slug, recommended_slugs, is_published, created_at"
        )
        .eq("is_published", true)
        .order("published_at", { ascending: false });

      if (error || !data || data.length === 0) {
        if (error) {
          console.warn("[wevino-catalog] Falling back to static WEVINO_BLOG_POSTS:", error.message);
        }
        return WEVINO_BLOG_POSTS;
      }

      return data.map(mapDbArticleToWeVinoPost);
    } catch {
      return WEVINO_BLOG_POSTS;
    }
  },
  ["wevino-live-blog-posts-v1"],
  {
    revalidate: 86400, // 24h; invalidated immediately via revalidateTag/updateTag('blog')
    tags: ["blog"],
  }
);

export async function getWeVinoBlogPostsServer(): Promise<WeVinoBlogPost[]> {
  return getCachedWeVinoBlogPosts();
}

export async function getWeVinoBlogBySlugServer(
  slug: string
): Promise<WeVinoBlogPost | undefined> {
  const posts = await getWeVinoBlogPostsServer();
  return posts.find((p) => p.slug === slug);
}

export async function getWeVinoRelatedBlogsServer(
  slug: string,
  limit = 3
): Promise<WeVinoBlogPost[]> {
  const posts = await getWeVinoBlogPostsServer();
  const current = posts.find((p) => p.slug === slug);
  if (!current) return posts.slice(0, limit);

  const explicitlyRelated = current.relatedSlugs
    .map((s) => posts.find((p) => p.slug === s))
    .filter((p): p is WeVinoBlogPost => Boolean(p && p.slug !== slug));

  const seen = new Set(explicitlyRelated.map((p) => p.slug));
  seen.add(slug);

  const rest = posts.filter((p) => !seen.has(p.slug));
  return [...explicitlyRelated, ...rest].slice(0, limit);
}

export type WeVinoBlogPostSummary = Omit<WeVinoBlogPost, "content"> & {
  readMinutesByLang: Record<WeVinoLang, string>;
};

export function summarizeWeVinoBlogPosts(
  posts: WeVinoBlogPost[]
): WeVinoBlogPostSummary[] {
  return posts.map(({ content, ...rest }) => ({
    ...rest,
    readMinutesByLang: {
      fr: calcReadTime(content?.fr || ""),
      nl: calcReadTime(content?.nl || ""),
      en: calcReadTime(content?.en || ""),
      de: calcReadTime(content?.de || ""),
    },
  }));
}
