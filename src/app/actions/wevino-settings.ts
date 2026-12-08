"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "@/app/actions/admin-auth";
import {
  BUSINESS_CONFIG_KEY,
  fetchWeVinoFullConfigUncached,
} from "@/lib/wevino-settings";
import { WEVINO_WINES, wineToProduct } from "@/lib/data/wines";
import { WEVINO_BLOG_POSTS } from "@/lib/data/wevino-blog";
import { calcReadTime } from "@/lib/blog-utils";
import type { WeVinoBusinessConfig } from "@/lib/wevino-config-types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function getWeVinoAdminBusinessConfigAction(): Promise<WeVinoBusinessConfig> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    throw new Error("Unauthorized.");
  }
  return fetchWeVinoFullConfigUncached();
}

export async function saveWeVinoBusinessConfigAction(
  input: Partial<WeVinoBusinessConfig>
): Promise<{ success: boolean; data: WeVinoBusinessConfig }> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    throw new Error("Unauthorized.");
  }

  const current = await fetchWeVinoFullConfigUncached();

  const cleanEmail = (val: unknown, fallback: string, label: string): string => {
    const str = String(val ?? fallback).trim().toLowerCase();
    if (!EMAIL_REGEX.test(str)) {
      throw new Error(`Invalid email address for ${label}: ${str}`);
    }
    return str;
  };

  const siteUrlRaw = String(input.siteUrl ?? current.siteUrl).trim().replace(/\/+$/, "");
  if (siteUrlRaw && !/^https?:\/\//i.test(siteUrlRaw)) {
    throw new Error("Site URL must start with http:// or https://");
  }

  const vatRaw = Number(input.vatRatePercent ?? current.vatRatePercent);
  if (!Number.isFinite(vatRaw) || vatRaw < 0 || vatRaw > 30) {
    throw new Error("VAT rate must be between 0 and 30%.");
  }

  const cleanIban = String(input.sepaIban ?? current.sepaIban)
    .replace(/\s+/g, "")
    .toUpperCase();
  if (cleanIban && !/^[A-Z]{2}[0-9A-Z]{10,32}$/.test(cleanIban)) {
    throw new Error("Invalid SEPA IBAN format (e.g., BE68539007547034).");
  }

  const cleanBic = String(input.sepaBic ?? current.sepaBic)
    .replace(/\s+/g, "")
    .toUpperCase();
  if (cleanBic && !/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(cleanBic)) {
    throw new Error("Invalid BIC format (8 or 11 alphanumeric characters).");
  }

  const sanitized: WeVinoBusinessConfig = {
    siteUrl: siteUrlRaw || current.siteUrl,
    brandName: String(input.brandName ?? current.brandName).trim() || "WEVINO",
    founderName: String(input.founderName ?? current.founderName).trim() || "Jurgen De Weghe",
    foundedYear: String(input.foundedYear ?? current.foundedYear).trim() || "2007",
    contactEmail: cleanEmail(input.contactEmail, current.contactEmail, "Contact Email"),
    notificationEmail: cleanEmail(
      input.notificationEmail,
      current.notificationEmail,
      "Notification Email"
    ),
    fromEmail: cleanEmail(input.fromEmail, current.fromEmail, "From Email"),
    fromName: String(input.fromName ?? current.fromName).trim() || "WeVino",
    replyToEmail: cleanEmail(
      input.replyToEmail,
      current.replyToEmail || current.contactEmail,
      "Reply-To Email"
    ),
    phone: String(input.phone ?? current.phone).trim() || "+32 475 39 87 55",
    whatsappNumber:
      String(input.whatsappNumber ?? current.whatsappNumber).replace(/[^\d]/g, "") ||
      "32475398755",
    instagramUrl: String(input.instagramUrl ?? current.instagramUrl).trim(),
    street: String(input.street ?? current.street).trim(),
    postalCode: String(input.postalCode ?? current.postalCode).trim() || "1770",
    city: String(input.city ?? current.city).trim() || "Liedekerke",
    country: String(input.country ?? current.country).trim() || "Belgium",
    countryCode:
      String(input.countryCode ?? current.countryCode).trim().toUpperCase() || "BE",
    bceNumber: String(input.bceNumber ?? current.bceNumber).trim(),
    sepaIban: cleanIban,
    sepaBic: cleanBic,
    sepaBeneficiary:
      String(input.sepaBeneficiary ?? current.sepaBeneficiary).trim() ||
      "WeVino / Jurgen De Weghe",
    vatRatePercent: Math.round(vatRaw * 100) / 100,
  };

  const nowIso = new Date().toISOString();

  const [{ error: err1 }, { error: err2 }] = await Promise.all([
    supabaseAdmin.from("store_settings").upsert(
      {
        key: BUSINESS_CONFIG_KEY,
        value: sanitized,
        description: "Canonical WeVino business, contact, legal & SEPA identity",
        updated_at: nowIso,
      },
      { onConflict: "key" }
    ),
    supabaseAdmin.from("store_settings").upsert(
      {
        key: "notification_email",
        value: sanitized.notificationEmail,
        description: "Primary admin notification email",
        updated_at: nowIso,
      },
      { onConflict: "key" }
    ),
  ]);

  if (err1) throw new Error(err1.message);
  if (err2) throw new Error(err2.message);

  revalidateTag("settings", "max");
  revalidateTag("store_settings", "max");
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings", "page");
  revalidatePath("/admin/emails", "page");

  return { success: true, data: sanitized };
}

/**
 * Non-destructive backfill from /admin/settings:
 * inserts any missing wines from WEVINO_WINES and missing articles from WEVINO_BLOG_POSTS
 * without touching existing edited records.
 */
export async function syncMissingCatalogAndBlogAction(): Promise<{
  success: boolean;
  insertedProducts: number;
  insertedArticles: number;
  message: string;
}> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    throw new Error("Unauthorized.");
  }

  const [{ data: existingProds, error: pErr }, { data: existingArts, error: aErr }, { data: cats }] =
    await Promise.all([
      supabaseAdmin.from("products").select("slug"),
      supabaseAdmin.from("articles").select("slug"),
      supabaseAdmin.from("categories").select("id, slug"),
    ]);

  if (pErr) throw new Error(`Products table unavailable: ${pErr.message}`);
  if (aErr) throw new Error(`Articles table unavailable: ${aErr.message}`);

  const catMap = new Map((cats || []).map((c: any) => [String(c.slug).toLowerCase(), c.id]));
  const existingProdSlugs = new Set((existingProds || []).map((p: any) => p.slug));
  const existingArtSlugs = new Set((existingArts || []).map((a: any) => a.slug));

  const missingProducts = WEVINO_WINES.filter((w) => !existingProdSlugs.has(w.slug)).map((w) => {
    const p = wineToProduct(w);
    return {
      slug: w.slug,
      category_id: catMap.get(w.color) || null,
      name: p.name,
      brand: w.producer,
      price_numeric: w.priceInclVat,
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

  if (missingProducts.length > 0) {
    for (let i = 0; i < missingProducts.length; i += 25) {
      const { error } = await supabaseAdmin
        .from("products")
        .upsert(missingProducts.slice(i, i + 25), {
          onConflict: "slug",
          ignoreDuplicates: true,
        });
      if (error) throw new Error(`Error inserting products: ${error.message}`);
    }
  }

  const missingArticles = WEVINO_BLOG_POSTS.filter((post) => !existingArtSlugs.has(post.slug)).map(
    (post, idx) => ({
      slug: post.slug,
      title: post.title.fr,
      excerpt: post.excerpt.fr,
      content: post.content.fr,
      translations: {
        fr: {
          title: post.title.fr,
          excerpt: post.excerpt.fr,
          metaDescription: (post as any).metaDescription?.fr || post.excerpt.fr,
          content: post.content.fr,
        },
        nl: {
          title: post.title.nl,
          excerpt: post.excerpt.nl,
          metaDescription: (post as any).metaDescription?.nl || post.excerpt.nl,
          content: post.content.nl,
        },
        en: {
          title: post.title.en,
          excerpt: post.excerpt.en,
          metaDescription: (post as any).metaDescription?.en || post.excerpt.en,
          content: post.content.en,
        },
        de: {
          title: post.title.de,
          excerpt: post.excerpt.de,
          metaDescription: (post as any).metaDescription?.de || post.excerpt.de,
          content: post.content.de,
        },
      },
      category: post.category,
      region_tag: post.regionTag,
      author: "Jurgen De Weghe",
      image: (post as any).image || "/images/wine/hero-cellar.jpg",
      read_time: calcReadTime(post.content.fr),
      featured: idx < 3,
      published_at: post.rawDate || "2026-11-25",
      wine_slug: post.featuredSlugs?.[0] || null,
      recommended_slugs: {
        featuredSlugs: post.featuredSlugs || [],
        relatedSlugs: post.relatedSlugs || [],
      },
      is_published: true,
    })
  );

  if (missingArticles.length > 0) {
    const { error } = await supabaseAdmin
      .from("articles")
      .upsert(missingArticles, { onConflict: "slug", ignoreDuplicates: true });
    if (error) throw new Error(`Error inserting articles: ${error.message}`);
  }

  revalidateTag("products", "max");
  revalidateTag("blog", "max");
  revalidatePath("/shop", "layout");
  revalidatePath("/blog", "layout");

  return {
    success: true,
    insertedProducts: missingProducts.length,
    insertedArticles: missingArticles.length,
    message: `Synced cleanly: +${missingProducts.length} wines, +${missingArticles.length} articles.`,
  };
}
