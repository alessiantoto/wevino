import { isSupabaseAdminConfigured, supabaseAdmin } from "@/lib/supabase-admin";
import { deleteFromR2, extractR2Key, isR2Configured, listR2Objects } from "@/lib/r2";

const DYNAMIC_R2_PREFIXES = [
  "products/",
  "blog/",
  "videos/",
  "promotie/",
  "campaigns/",
  "guides/",
  "reviews/",
];

const SUPABASE_BUCKETS = [
  "products",
  "marketing",
  "videos",
  "influencers",
  "review-images",
  "media",
  "blog",
];

/**
 * Extracts R2 or Supabase Storage media URLs embedded inside HTML or Markdown text.
 */
export function extractMediaUrlsFromText(text?: string | null): string[] {
  if (!text || typeof text !== "string") return [];
  const matches =
    text.match(/https?:\/\/(?:media\.wevino\.be|[^/\s"')]+\.supabase\.co\/storage\/v1\/object\/public)\/[^\s"')<>]+/gi) ||
    [];
  return Array.from(new Set(matches));
}

function extractSupabaseStorageRef(url: string): { bucket: string; path: string } | null {
  if (!url || typeof url !== "string") return null;
  const cleanUrl = url.trim().split("#")[0].split("?")[0];
  for (const bucket of SUPABASE_BUCKETS) {
    const marker = `/public/${bucket}/`;
    const idx = cleanUrl.indexOf(marker);
    if (idx !== -1) {
      const rawPath = cleanUrl.slice(idx + marker.length).replace(/^\/+/, "");
      if (!rawPath) return null;
      try {
        return { bucket, path: decodeURIComponent(rawPath) };
      } catch {
        return { bucket, path: rawPath };
      }
    }
  }
  return null;
}

function addUrlRefs(url: unknown, r2Keys: Set<string>, supaRefs: Set<string>) {
  if (typeof url !== "string" || !url.trim()) return;
  const r2Key = extractR2Key(url);
  if (r2Key) r2Keys.add(r2Key);
  const supa = extractSupabaseStorageRef(url);
  if (supa) supaRefs.add(`${supa.bucket}/${supa.path}`);
}

/**
 * Collects every R2 key and Supabase Storage path currently referenced in the database.
 */
export async function collectReferencedMediaKeys(): Promise<{
  r2Keys: Set<string>;
  supaRefs: Set<string>;
}> {
  const r2Keys = new Set<string>();
  const supaRefs = new Set<string>();
  if (!isSupabaseAdminConfigured) return { r2Keys, supaRefs };

  const [productsRes, articlesRes, videosRes, reviewsRes, broadcastsRes, settingsRes] =
    await Promise.all([
      supabaseAdmin.from("products").select("main_image, images, variants"),
      supabaseAdmin.from("articles").select("image, content, translations"),
      supabaseAdmin.from("product_videos").select("video_url"),
      supabaseAdmin.from("reviews").select("image_url, images"),
      supabaseAdmin.from("email_broadcasts").select("image_url"),
      supabaseAdmin
        .from("store_settings")
        .select("key, value")
        .in("key", ["blog_articles", "active_promotion", "popup_config"]),
    ]);

  for (const p of productsRes.data || []) {
    addUrlRefs(p.main_image, r2Keys, supaRefs);
    if (Array.isArray(p.images)) {
      for (const img of p.images) addUrlRefs(img, r2Keys, supaRefs);
    }
    const vars =
      typeof p.variants === "string"
        ? (() => {
            try {
              return JSON.parse(p.variants);
            } catch {
              return {};
            }
          })()
        : p.variants;
    if (Array.isArray(vars?.options)) {
      for (const opt of vars.options) addUrlRefs(opt?.image, r2Keys, supaRefs);
    }
  }

  for (const a of articlesRes.data || []) {
    addUrlRefs(a.image, r2Keys, supaRefs);
    for (const u of extractMediaUrlsFromText(a.content)) addUrlRefs(u, r2Keys, supaRefs);
    if (a.translations && typeof a.translations === "object") {
      for (const locVal of Object.values(a.translations as Record<string, any>)) {
        for (const u of extractMediaUrlsFromText(locVal?.content)) addUrlRefs(u, r2Keys, supaRefs);
      }
    }
  }

  for (const v of videosRes.data || []) {
    addUrlRefs(v.video_url, r2Keys, supaRefs);
  }

  for (const r of reviewsRes.data || []) {
    addUrlRefs((r as any).image_url, r2Keys, supaRefs);
    if (Array.isArray((r as any).images)) {
      for (const img of (r as any).images) addUrlRefs(img, r2Keys, supaRefs);
    }
  }

  for (const b of broadcastsRes.data || []) {
    addUrlRefs(b.image_url, r2Keys, supaRefs);
  }

  for (const row of settingsRes.data || []) {
    const val = row.value;
    if (row.key === "blog_articles") {
      const list =
        typeof val === "string"
          ? (() => {
              try {
                return JSON.parse(val);
              } catch {
                return [];
              }
            })()
          : Array.isArray(val)
          ? val
          : [];
      for (const post of list) {
        addUrlRefs(post?.image, r2Keys, supaRefs);
        for (const u of extractMediaUrlsFromText(post?.content)) addUrlRefs(u, r2Keys, supaRefs);
      }
    } else if (row.key === "active_promotion" && val && typeof val === "object") {
      addUrlRefs((val as any).image, r2Keys, supaRefs);
    } else if (row.key === "popup_config" && val && typeof val === "object") {
      addUrlRefs((val as any).pdf_url, r2Keys, supaRefs);
    }
  }

  return { r2Keys, supaRefs };
}

/**
 * Safely deletes storage files for removed/replaced media URLs ONLY when no other DB row references them.
 * Should be called AFTER the database write/delete has succeeded.
 */
export async function safeDeleteMediaUrls(urls: Array<string | null | undefined>): Promise<{
  deletedR2: string[];
  deletedSupabase: string[];
  skippedReferenced: string[];
}> {
  const deletedR2: string[] = [];
  const deletedSupabase: string[] = [];
  const skippedReferenced: string[] = [];

  const uniqueUrls = Array.from(
    new Set(urls.filter((u): u is string => typeof u === "string" && u.trim().length > 0))
  );
  if (uniqueUrls.length === 0) {
    return { deletedR2, deletedSupabase, skippedReferenced };
  }

  const { r2Keys: activeR2Keys, supaRefs: activeSupaRefs } = await collectReferencedMediaKeys();

  for (const url of uniqueUrls) {
    const r2Key = extractR2Key(url);
    if (r2Key) {
      // Never auto-delete mirrored static assets under images/ during product/blog edits
      if (r2Key.startsWith("images/")) {
        skippedReferenced.push(r2Key);
        continue;
      }
      if (activeR2Keys.has(r2Key)) {
        skippedReferenced.push(r2Key);
        continue;
      }
      if (isR2Configured) {
        try {
          await deleteFromR2(r2Key);
          deletedR2.push(r2Key);
        } catch (err) {
          console.error("[MEDIA CLEANUP] Failed deleting R2 key:", r2Key, err);
        }
      }
      continue;
    }

    const supa = extractSupabaseStorageRef(url);
    if (supa) {
      const refId = `${supa.bucket}/${supa.path}`;
      if (activeSupaRefs.has(refId)) {
        skippedReferenced.push(refId);
        continue;
      }
      if (isSupabaseAdminConfigured) {
        try {
          await supabaseAdmin.storage.from(supa.bucket).remove([supa.path]);
          deletedSupabase.push(refId);
        } catch (err) {
          console.error("[MEDIA CLEANUP] Failed deleting Supabase file:", refId, err);
        }
      }
    }
  }

  return { deletedR2, deletedSupabase, skippedReferenced };
}

export interface OrphanAuditResult {
  configured: boolean;
  scannedDynamicObjects: number;
  referencedCount: number;
  orphanKeys: string[];
  deletedKeys: string[];
  freedBytes: number;
  dryRun: boolean;
}

/**
 * Audits and optionally purges dead/orphan uploaded files in R2 across dynamic upload folders.
 * Static mirrored `images/*` assets are preserved.
 */
export async function auditAndCleanR2Orphans(options?: {
  dryRun?: boolean;
  minAgeHours?: number;
}): Promise<OrphanAuditResult> {
  const dryRun = options?.dryRun ?? true;
  const minAgeHours = options?.minAgeHours ?? 24;

  if (!isR2Configured) {
    return {
      configured: false,
      scannedDynamicObjects: 0,
      referencedCount: 0,
      orphanKeys: [],
      deletedKeys: [],
      freedBytes: 0,
      dryRun,
    };
  }

  const [{ r2Keys }, ...prefixLists] = await Promise.all([
    collectReferencedMediaKeys(),
    ...DYNAMIC_R2_PREFIXES.map((prefix) => listR2Objects(prefix)),
  ]);

  const allDynamicObjects = prefixLists.flat();
  const cutoffMs = Date.now() - Math.max(0, minAgeHours) * 60 * 60 * 1000;

  const orphans = allDynamicObjects.filter((obj) => {
    if (r2Keys.has(obj.key)) return false;
    if (minAgeHours > 0 && obj.lastModified && obj.lastModified.getTime() > cutoffMs) {
      return false;
    }
    return true;
  });

  const deletedKeys: string[] = [];
  let freedBytes = 0;

  for (const orphan of orphans) {
    freedBytes += orphan.size || 0;
    if (!dryRun) {
      try {
        await deleteFromR2(orphan.key);
        deletedKeys.push(orphan.key);
      } catch (err) {
        console.error("[MEDIA AUDIT] Failed to delete orphan R2 key:", orphan.key, err);
      }
    }
  }

  return {
    configured: true,
    scannedDynamicObjects: allDynamicObjects.length,
    referencedCount: r2Keys.size,
    orphanKeys: orphans.map((o) => o.key),
    deletedKeys,
    freedBytes,
    dryRun,
  };
}
