'use server';

import { uploadBufferToR2, deleteFromR2 } from '@/lib/r2';

import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-admin';
import type { Product, ProductVideo } from '@/lib/api';
import { WEVINO_PRODUCTS } from '@/lib/data/wines';
import { isRealWineImage } from '@/lib/data/wine-media';
import { isAdminAuthorized } from './admin-auth';
import { revalidatePath, revalidateTag, unstable_cache, updateTag } from 'next/cache';

// Helper to safely parse JSONB fields from DB
const parseJSONB = (val: any) => {
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch (e) { return val; }
  }
  return val;
};

// Map DB row to Product interface
const mapProduct = (p: any): Product => {
  // name and description might be JSONB for i18n
  const nameStr =
    typeof p.name === 'object' && p.name !== null
      ? (p.name.fr || p.name.nl || p.name.en || p.name.de || '')
      : (p.name || '');
  const descStr =
    typeof p.description === 'object' && p.description !== null
      ? (p.description.fr || p.description.nl || p.description.en || p.description.de || '')
      : (p.description || '');

  const DEFAULT_IMAGE = '/images/wine/red-wine-cutout.png';
  const staticFallback = WEVINO_PRODUCTS.find((w) => w.slug === p.slug);
  const parsedMeta = parseJSONB(p.metadata);
  const metaObj =
    parsedMeta && typeof parsedMeta === 'object' ? (parsedMeta as Record<string, unknown>) : {};
  const fallbackMeta = staticFallback?.metadata || {};

  const dbHasRealMain = isRealWineImage(p.main_image);
  const dbRealGallery = Array.isArray(p.images)
    ? (p.images as string[]).filter((x) => isRealWineImage(x))
    : [];

  const mainImage = dbHasRealMain
    ? p.main_image
    : staticFallback?.image || p.main_image || DEFAULT_IMAGE;
  const allImages =
    dbRealGallery.length > 0
      ? dbRealGallery
      : staticFallback?.images && staticFallback.images.some((x) => isRealWineImage(x))
      ? staticFallback.images
      : [mainImage];

  const mergedMeta: Record<string, unknown> = {
    ...fallbackMeta,
    ...metaObj,
    ...(metaObj.e_label ? {} : fallbackMeta.e_label ? { e_label: fallbackMeta.e_label } : {}),
    ...(metaObj.abv ? {} : fallbackMeta.abv ? { abv: fallbackMeta.abv } : {}),
    ...(metaObj.certification
      ? {}
      : fallbackMeta.certification
      ? { certification: fallbackMeta.certification }
      : {}),
  };

  return {
    id: p.id,
    slug: p.slug,
    name: nameStr,
    price: p.price_numeric ? parseFloat(p.price_numeric) : 0,
    originalPrice: p.original_price_numeric ? parseFloat(p.original_price_numeric) : undefined,
    description: descStr,
    image: mainImage,
    images: allImages,
    stock_quantity: p.stock_quantity ?? 0,
    weight: p.weight || 1.35,
    length_mm: p.length_mm || 100,
    width_mm: p.width_mm || 100,
    height_mm: p.height_mm || 100,
    is_active: p.is_active,
    variants: parseJSONB(p.variants) || undefined,
    bundleVariants: parseJSONB(p.bundleVariants) || undefined,
    advantages: parseJSONB(p.advantages) || undefined,
    usage_signs: parseJSONB(p.usage_signs) || undefined,
    specs: parseJSONB(p.specs_summary) || undefined,
    specs_summary: parseJSONB(p.specs_summary) || undefined,
    badge: p.badge || undefined,
    brand: p.brand || (mergedMeta.producer as string | undefined) || 'WeVino',
    metadata: mergedMeta,
  };
};

const PUBLIC_PRODUCT_COLUMNS = 'id, slug, name, brand, price_numeric, original_price_numeric, description, main_image, images, stock_quantity, weight, length_mm, width_mm, height_mm, is_active, variants, advantages, usage_signs, specs_summary, badge, metadata, updated_at, created_at';

const getCachedProducts = unstable_cache(
  async (): Promise<Product[]> => {
    if (!isSupabaseAdminConfigured) {
      return WEVINO_PRODUCTS;
    }
    try {
      const { data, error } = await supabaseAdmin
        .from('products')
        .select(PUBLIC_PRODUCT_COLUMNS)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1000);

      if (error || !data || data.length === 0) {
        if (error) console.error('Error fetching products:', error);
        return WEVINO_PRODUCTS;
      }

      return data.map(mapProduct);
    } catch {
      return WEVINO_PRODUCTS;
    }
  },
  ['public-products-list-wevino-v2'],
  {
    revalidate: 86400, // 24 hours cache
    tags: ['products']
  }
);

export async function getProductsServer(): Promise<Product[]> {
  return getCachedProducts();
}

const getCachedActiveProductCount = unstable_cache(
  async (): Promise<number> => {
    if (!isSupabaseAdminConfigured) {
      return WEVINO_PRODUCTS.length;
    }
    try {
      const { count, error } = await supabaseAdmin
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);

      if (error || typeof count !== 'number' || count <= 0) {
        return WEVINO_PRODUCTS.length;
      }
      return count;
    } catch {
      return WEVINO_PRODUCTS.length;
    }
  },
  ['public-products-count-wevino-v1'],
  {
    revalidate: 86400,
    tags: ['products'],
  }
);

export async function getActiveProductCountServer(): Promise<number> {
  return getCachedActiveProductCount();
}

export async function getAdminProductsServer(): Promise<Product[]> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    return [];
  }

  const { data, error } = await supabaseAdmin
    .from('products')
    .select(PUBLIC_PRODUCT_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching admin products:', error);
    return [];
  }

  return (data || []).map(mapProduct);
}

const getCachedProductBySlug = unstable_cache(
  async (slug: string): Promise<Product | null> => {
    const fallback = WEVINO_PRODUCTS.find((p) => p.slug === slug) || null;
    if (!isSupabaseAdminConfigured) {
      return fallback;
    }
    try {
      const { data, error } = await supabaseAdmin
        .from('products')
        .select(PUBLIC_PRODUCT_COLUMNS)
        .eq('slug', slug)
        .single();

      if (error || !data) {
        return fallback;
      }

      return mapProduct(data);
    } catch {
      return fallback;
    }
  },
  ['product-by-slug-wevino-v2'],
  {
    revalidate: 86400, // 24 hours cache
    tags: ['products']
  }
);

export async function getProductBySlugServer(slug: string): Promise<Product | null> {
  return getCachedProductBySlug(slug);
}

export async function getAdminProductBySlugServer(slug: string): Promise<Product | null> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return null;
  if (!isSupabaseAdminConfigured) {
    return WEVINO_PRODUCTS.find((p) => p.slug === slug) || null;
  }
  const { data, error } = await supabaseAdmin
    .from('products')
    .select(PUBLIC_PRODUCT_COLUMNS)
    .eq('slug', slug)
    .maybeSingle();
  if (error || !data) {
    return WEVINO_PRODUCTS.find((p) => p.slug === slug) || null;
  }
  return mapProduct(data);
}

import { getActiveVideosServer } from './admin-videos';

const getCachedPublicInfluencers = unstable_cache(
  async (): Promise<ProductVideo[]> => {
    return getActiveVideosServer();
  },
  ['public-influencers-list-v3'],
  {
    revalidate: 86400, // 24h, invalidated via revalidateTag('videos') from admin
    tags: ['videos', 'influencers']
  }
);

export async function getPublicInfluencers(): Promise<ProductVideo[]> {
  return getCachedPublicInfluencers();
}

async function deleteImageFromAnyStorage(urlOrKey: string) {
  if (!urlOrKey) return;
  try {
    if (urlOrKey.includes('media.wevino.be/')) {
      const key = urlOrKey.split('media.wevino.be/')[1]?.split('#')[0].split('?')[0];
      if (key) await deleteFromR2(key);
    } else if (urlOrKey.includes('/public/products/')) {
      const path = urlOrKey.split('/public/products/')[1]?.split('#')[0].split('?')[0];
      if (path) await supabaseAdmin.storage.from('products').remove([path]);
    } else if (urlOrKey.startsWith('products/')) {
      await deleteFromR2(urlOrKey);
    }
  } catch (e) {
    console.error('Failed to delete image:', urlOrKey, e);
  }
}

export async function deleteProductServer(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return { success: false, error: 'Unauthorized' };
    }

    // Delete orphaned images from storage (Cloudflare R2 + fallback Supabase)
    const { data: product } = await supabaseAdmin.from('products').select('*').eq('id', id).single();
    if (product) {
      if (product.main_image) await deleteImageFromAnyStorage(product.main_image);
      if (Array.isArray(product.images)) {
        for (const img of product.images) {
          if (img !== product.main_image) await deleteImageFromAnyStorage(img);
        }
      }
      const variants = parseJSONB(product.variants);
      if (variants && variants.options) {
        for (const v of variants.options) {
          if (v.image) await deleteImageFromAnyStorage(v.image);
        }
      }
    }

    const { error } = await supabaseAdmin
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting product:', error);
      return { success: false, error: error.message };
    }

    updateTag('products');
    revalidatePath('/fr', 'page');
    revalidatePath('/nl', 'page');
    revalidatePath('/en', 'page');
    revalidatePath('/de', 'page');
    revalidatePath('/fr/shop', 'page');
    revalidatePath('/nl/shop', 'page');
    revalidatePath('/en/shop', 'page');
    revalidatePath('/de/shop', 'page');
    revalidatePath('/admin/products');

    return { success: true };
  } catch (error: any) {
    console.error('Error deleting product:', error);
    return { success: false, error: error.message };
  }
}

function generateSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

export async function saveProductServer(formData: FormData): Promise<{ success: boolean; error?: string }> {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return { success: false, error: 'Unauthorized' };
    }

    const productData = JSON.parse(formData.get('product') as string);
    const variantsData = JSON.parse(formData.get('variants') as string);

    const isNew = productData.id === 'new' || productData.id === 'nou' || !productData.id;
    let oldProduct: any = null;
    if (!isNew) {
      const { data } = await supabaseAdmin.from('products').select('*').eq('id', productData.id).single();
      oldProduct = data;
    }

    const filesToDelete: string[] = [];

    let mainImageUrl = productData.image || null;

    const { validateImageUpload } = await import('@/lib/security');

    // 1. Upload Main Image to Cloudflare R2
    const mainImageFile = formData.get('mainImage') as File | null;
    if (mainImageFile) {
      const { ext, contentType } = validateImageUpload(mainImageFile);
      if (oldProduct && oldProduct.main_image) {
        await deleteImageFromAnyStorage(oldProduct.main_image);
      }
      const r2Key = `products/main/${Date.now()}_main.${ext}`;
      const buffer = Buffer.from(await mainImageFile.arrayBuffer());
      const { publicUrl } = await uploadBufferToR2(r2Key, buffer, contentType);
      mainImageUrl = publicUrl;
    }

    // 2. Upload Variant Images & Map Variants
    const finalVariants = [];
    for (const v of variantsData) {
      let vImageUrl = v.image || null;
      const vFile = formData.get(`variantImage_${v.id}`) as File | null;
      if (vFile) {
        const { ext, contentType } = validateImageUpload(vFile);
        if (oldProduct) {
          const oldVariants = parseJSONB(oldProduct.variants);
          const oldVar = oldVariants?.options?.find((opt:any) => opt.id === v.id);
          if (oldVar && oldVar.image) {
            await deleteImageFromAnyStorage(oldVar.image);
          }
        }
        const safeVarId = String(v.id || 'v').replace(/[^a-zA-Z0-9_-]/g, '');
        const r2Key = `products/variants/${Date.now()}_var_${safeVarId}.${ext}`;
        const buffer = Buffer.from(await vFile.arrayBuffer());
        const { publicUrl } = await uploadBufferToR2(r2Key, buffer, contentType);
        vImageUrl = publicUrl;
      }
      finalVariants.push({
        id: v.id,
        name: v.name,
        price: v.price,
        status: v.status,
        stock: parseInt(v.stock) || 0,
        image: vImageUrl
      });
    }

    // Check for deleted variants that had images
    if (oldProduct) {
      const oldVariants = parseJSONB(oldProduct.variants);
      if (oldVariants && oldVariants.options) {
        for (const oldVar of oldVariants.options) {
          const stillExists = finalVariants.some(v => v.id === oldVar.id);
          if (!stillExists && oldVar.image) {
            try {
              const url = new URL(oldVar.image);
              const pathParts = url.pathname.split('/public/products/');
              if (pathParts.length > 1) filesToDelete.push(pathParts[1]);
            } catch(e) {}
          }
        }
      }
    }

    // 3. Upsert DB Row
    const slug = productData.slug || generateSlug(productData.name);
    
    // Format JSONB variants properly.
    const variantsJsonb = { 
      type: productData.variant_type || 'flavor', 
      options: finalVariants 
    };

    const payload = {
      name: {
        fr: productData.name || 'New Product',
        nl: productData.name || 'New Product',
        en: productData.name || 'New Product',
        de: productData.name || 'New Product',
      },
      slug,
      price_numeric: parseFloat(productData.price) || 0,
      original_price_numeric: productData.originalPrice ? parseFloat(productData.originalPrice) : null,
      stock_quantity: parseInt(productData.inventory) || 0,
      weight: parseFloat(productData.weight) || 1.35,
      length_mm: parseInt(productData.length_mm) || 100,
      width_mm: parseInt(productData.width_mm) || 100,
      height_mm: parseInt(productData.height_mm) || 100,
      description: {
        fr: productData.description || '',
        nl: productData.description || '',
        en: productData.description || '',
        de: productData.description || '',
      },
      main_image: mainImageUrl,
      variants: variantsJsonb,
      is_active: productData.status === 'active',
      badge: productData.badge || null,
      advantages: productData.advantages || null,
      usage_signs: productData.usage_signs || null,
      specs_summary: productData.specs_summary || null,
    };

    let result;
    if (isNew) {
      result = await supabaseAdmin.from('products').insert(payload);
    } else {
      result = await supabaseAdmin.from('products').update(payload).eq('id', productData.id);
    }

    if (result.error) {
      console.error("DB Upsert error:", result.error);
      return { success: false, error: result.error.message };
    }

    if (filesToDelete.length > 0) {
      for (const f of filesToDelete) {
        await deleteImageFromAnyStorage(f);
      }
    }

    updateTag('products');
    revalidatePath('/fr', 'page');
    revalidatePath('/nl', 'page');
    revalidatePath('/en', 'page');
    revalidatePath('/de', 'page');
    revalidatePath('/fr/shop', 'page');
    revalidatePath('/nl/shop', 'page');
    revalidatePath('/en/shop', 'page');
    revalidatePath('/de/shop', 'page');
    revalidatePath('/admin/products');

    return { success: true };
  } catch (error: any) {
    console.error('Error saving product:', error);
    return { success: false, error: error.message };
  }
}

