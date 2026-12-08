#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import ts from "typescript";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const OVERWRITE = args.has("--overwrite");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const tsModuleCache = new Map();

function loadTsExports(relPath) {
  const absPath = path.isAbsolute(relPath) ? relPath : path.join(ROOT, relPath);
  if (tsModuleCache.has(absPath)) {
    return tsModuleCache.get(absPath);
  }
  const source = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: absPath,
  });

  const mod = { exports: {} };
  tsModuleCache.set(absPath, mod.exports);
  const localRequire = createRequire(absPath);
  const customRequire = (spec) => {
    if (spec.startsWith("./") || spec.startsWith("../")) {
      const resolvedTs = path.resolve(path.dirname(absPath), `${spec}.ts`);
      if (fs.existsSync(resolvedTs)) {
        return loadTsExports(resolvedTs);
      }
      const resolvedTsx = path.resolve(path.dirname(absPath), `${spec}.tsx`);
      if (fs.existsSync(resolvedTsx)) {
        return loadTsExports(resolvedTsx);
      }
    }
    return localRequire(spec);
  };
  const fn = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    outputText
  );
  fn(mod.exports, customRequire, mod, absPath, path.dirname(absPath));
  tsModuleCache.set(absPath, mod.exports);
  return mod.exports;
}

function stripTags(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function calcReadTime(html) {
  const words = stripTags(html).split(/\s+/).filter(Boolean).length;
  return `${Math.max(3, Math.round(words / 220))} min`;
}

async function main() {
  loadEnvFile(path.join(ROOT, ".env.local"));

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const primaryAdminEmail = (
    process.env.ADMIN_PRIMARY_EMAIL || "jdeweghe@wevino.be"
  )
    .trim()
    .toLowerCase();

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "[SEED] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
    );
    process.exit(1);
  }

  console.log("[SEED] Loading TypeScript catalog & journal source modules...");
  const winesMod = loadTsExports("src/lib/data/wines.ts");
  const blogAMod = loadTsExports("src/lib/data/wevino-blog-a.ts");
  const blogBMod = loadTsExports("src/lib/data/wevino-blog-b.ts");
  const blogCMod = loadTsExports("src/lib/data/wevino-blog-c.ts");
  const blogDMod = loadTsExports("src/lib/data/wevino-blog-d.ts");

  const wines = winesMod.WEVINO_WINES || [];
  const wineToProduct = winesMod.wineToProduct;
  const blogPosts = [
    ...(blogAMod.wevinoBlogPostsA || []),
    ...(blogBMod.WEVINO_BLOG_POSTS_B || []),
    ...(blogCMod.WEVINO_BLOG_POSTS_C || []),
    ...(blogDMod.WEVINO_BLOG_POSTS_D || []),
  ];

  console.log(
    `[SEED] Parsed ${wines.length} wines and ${blogPosts.length} 4-language journal posts.`
  );

  if (DRY_RUN) {
    console.log("[SEED] --dry-run enabled: skipping Supabase database writes.");
    return;
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Verify schema exists
  const probe = await supabase.from("products").select("id").limit(1);
  if (probe.error) {
    console.error("\n[SEED] Database schema is not ready yet!");
    console.error("Supabase response:", probe.error.message);
    console.error(
      "\nPlease run scripts/wevino_supabase_schema.sql in your Supabase Dashboard -> SQL Editor first, then re-run:\n  npm run db:seed\n"
    );
    process.exit(1);
  }

  // 2. Load category UUID map
  const { data: catRows } = await supabase
    .from("categories")
    .select("id, slug");
  const categoryBySlug = new Map(
    (catRows || []).map((c) => [String(c.slug).toLowerCase(), c.id])
  );

  // 3. Seed products (94 wines) non-destructively
  const { data: existingProducts } = await supabase
    .from("products")
    .select("slug");
  const existingProductSlugs = new Set(
    (existingProducts || []).map((p) => p.slug)
  );

  const productRows = wines.map((w) => {
    const p = wineToProduct(w);
    const categoryId = categoryBySlug.get(w.color) || null;
    return {
      slug: w.slug,
      category_id: categoryId,
      name: p.name,
      brand: w.producer,
      price_numeric: w.priceInclVat,
      original_price_numeric: null,
      description: p.description,
      main_image: p.image,
      images: p.images || [p.image],
      stock_quantity: w.stock,
      weight: p.weight || 1.35,
      length_mm: p.length_mm || 90,
      width_mm: p.width_mm || 90,
      height_mm: p.height_mm || 320,
      is_active: true,
      advantages: p.advantages,
      usage_signs: p.usage_signs,
      specs_summary: {
        vintage: w.vintage,
        region: w.region,
        appellation: w.appellation,
        country: w.country,
        color: w.color,
        format: w.format,
        grapes: w.grapes,
        drinking_window: w.drinkingWindow,
        serving_temp: w.servingTemp,
      },
      badge: p.badge || w.region.toUpperCase(),
      metadata: {
        ...(p.metadata || {}),
        display_name: w.name,
        source_id: w.id,
      },
    };
  });

  const productsToWrite = OVERWRITE
    ? productRows
    : productRows.filter((row) => !existingProductSlugs.has(row.slug));

  if (productsToWrite.length > 0) {
    const chunkSize = 25;
    for (let i = 0; i < productsToWrite.length; i += chunkSize) {
      const chunk = productsToWrite.slice(i, i + chunkSize);
      const { error } = await supabase
        .from("products")
        .upsert(chunk, { onConflict: "slug", ignoreDuplicates: !OVERWRITE });
      if (error) {
        throw new Error(`Products upsert failed: ${error.message}`);
      }
    }
    console.log(
      `[SEED] ${OVERWRITE ? "Upserted" : "Inserted missing"} ${productsToWrite.length} products.`
    );
  } else {
    console.log(
      `[SEED] All ${wines.length} products already present in Supabase (use --overwrite to force update).`
    );
  }

  if (OVERWRITE) {
    const activeSlugs = new Set(wines.map((w) => w.slug));
    const { data: allDbProducts } = await supabase
      .from("products")
      .select("id, slug, is_active, metadata");
    const staleIds = (allDbProducts || [])
      .filter((row) => {
        if (!row.is_active || activeSlugs.has(row.slug)) return false;
        const srcId = String(row.metadata?.source_id || "");
        return srcId.startsWith("wine-");
      })
      .map((row) => row.id);
    if (staleIds.length > 0) {
      const { error: deactErr } = await supabase
        .from("products")
        .update({ is_active: false })
        .in("id", staleIds);
      if (deactErr) {
        console.warn(`[SEED] Warning deactivating stale products: ${deactErr.message}`);
      } else {
        console.log(`[SEED] Deactivated ${staleIds.length} removed catalog products.`);
      }
    }
  }

  // 4. Seed 12 multilingual blog articles non-destructively
  const { data: existingArticles } = await supabase
    .from("articles")
    .select("slug");
  const existingArticleSlugs = new Set(
    (existingArticles || []).map((a) => a.slug)
  );

  const articleRows = blogPosts.map((post, idx) => ({
    slug: post.slug,
    title: post.title.fr,
    excerpt: post.excerpt.fr,
    content: post.content.fr,
    translations: {
      fr: {
        title: post.title.fr,
        excerpt: post.excerpt.fr,
        metaDescription: post.metaDescription?.fr || post.excerpt.fr,
        content: post.content.fr,
      },
      nl: {
        title: post.title.nl,
        excerpt: post.excerpt.nl,
        metaDescription: post.metaDescription?.nl || post.excerpt.nl,
        content: post.content.nl,
      },
      en: {
        title: post.title.en,
        excerpt: post.excerpt.en,
        metaDescription: post.metaDescription?.en || post.excerpt.en,
        content: post.content.en,
      },
      de: {
        title: post.title.de,
        excerpt: post.excerpt.de,
        metaDescription: post.metaDescription?.de || post.excerpt.de,
        content: post.content.de,
      },
    },
    category: post.category,
    region_tag: post.regionTag,
    author: "Jurgen De Weghe",
    image: post.image || "/images/wine/hero-cellar.jpg",
    read_time: calcReadTime(post.content.fr),
    featured: idx < 3,
    published_at: post.rawDate || "2026-11-25",
    wine_slug: post.featuredSlugs?.[0] || null,
    recommended_slugs: {
      featuredSlugs: post.featuredSlugs || [],
      relatedSlugs: post.relatedSlugs || [],
    },
    is_published: true,
  }));

  const articlesToWrite = OVERWRITE
    ? articleRows
    : articleRows.filter((row) => !existingArticleSlugs.has(row.slug));

  if (articlesToWrite.length > 0) {
    const { error } = await supabase
      .from("articles")
      .upsert(articlesToWrite, { onConflict: "slug", ignoreDuplicates: !OVERWRITE });
    if (error) {
      throw new Error(`Articles upsert failed: ${error.message}`);
    }
    console.log(
      `[SEED] ${OVERWRITE ? "Upserted" : "Inserted missing"} ${articlesToWrite.length} multilingual articles.`
    );
  } else {
    console.log(
      `[SEED] All ${blogPosts.length} journal articles already present in Supabase.`
    );
  }

  // 5. Ensure primary admin exists in admin_users and Supabase Auth
  const { error: adminInsertErr } = await supabase
    .from("admin_users")
    .upsert(
      {
        email: primaryAdminEmail,
        full_name: "Jurgen De Weghe",
        role: "super_admin",
        is_active: true,
      },
      { onConflict: "email", ignoreDuplicates: true }
    );
  if (adminInsertErr) {
    console.warn("[SEED] admin_users note:", adminInsertErr.message);
  }

  const { data: usersList } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  const existingAuth = (usersList?.users || []).find(
    (u) => u.email?.toLowerCase() === primaryAdminEmail
  );

  if (!existingAuth) {
    const generatedPassword =
      process.env.ADMIN_INITIAL_PASSWORD ||
      `Wv!${crypto.randomBytes(9).toString("base64url")}9`;
    const { error: createAuthErr } = await supabase.auth.admin.createUser({
      email: primaryAdminEmail,
      password: generatedPassword,
      email_confirm: true,
      user_metadata: { name: "Jurgen De Weghe", role: "super_admin" },
    });
    if (createAuthErr) {
      console.warn(
        `[SEED] Could not create Supabase Auth admin (${primaryAdminEmail}):`,
        createAuthErr.message
      );
    } else {
      console.log("\n========================================================");
      console.log("  WEVINO ADMIN AUTH ACCOUNT CREATED");
      console.log(`  Email:    ${primaryAdminEmail}`);
      console.log(`  Password: ${generatedPassword}`);
      console.log("  (Save this password or change it inside /admin/settings)");
      console.log("========================================================\n");
    }
  } else {
    console.log(`[SEED] Supabase Auth admin ${primaryAdminEmail} already exists.`);
  }

  // 6. Verify live row counts
  const [{ count: prodCount }, { count: artCount }, { count: settingsCount }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("articles").select("*", { count: "exact", head: true }),
      supabase.from("store_settings").select("*", { count: "exact", head: true }),
    ]);

  console.log(
    `[SEED] Done. Supabase totals -> products: ${prodCount}, articles: ${artCount}, store_settings: ${settingsCount}`
  );
}

main().catch((err) => {
  console.error("[SEED] Fatal error:", err);
  process.exit(1);
});
