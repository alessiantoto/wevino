'use server';

import { uploadBufferToR2, deleteFromR2 } from '@/lib/r2';

import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-admin';
import type { Product, ProductVideo } from '@/lib/api';
import { WEVINO_PRODUCTS } from '@/lib/data/wines';
import { isAdminAuthorized } from './admin-auth';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';

// Helper to safely parse JSONB fields from DB
const parseJSONB = (val: any) => {
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch (e) { return val; }
  }
  return val;
};

const MOCK_BUNDLE_VARIANTS: Record<string, any> = {
  "pachet-maieu-jeleuri": {
    size: {
      label: { ro: "Mărime", en: "Size" },
      options: ["S", "M", "L", "XL"]
    },
    flavor: {
      label: { ro: "Aromă Jeleuri", en: "Gummies Flavor" },
      options: [
        { name: { ro: "Căpșuni Dulci", en: "Sweet Strawberry" }, imageIndex: 0 },
        { name: { ro: "Explozie de Afine", en: "Blueberry Blast" }, imageIndex: 0 },
        { name: { ro: "Pepene Roșu", en: "Watermelon" }, imageIndex: 0 },
        { name: { ro: "Lemon & Lime", en: "Lemon & Lime" }, imageIndex: 0 }
      ]
    }
  }
};

// Map DB row to Product interface
const mapProduct = (p: any): Product => {
  // name and description might be JSONB for i18n
  const nameStr = typeof p.name === 'object' ? (p.name.ro || p.name.en || '') : (p.name || '');
  const descStr = typeof p.description === 'object' ? (p.description.ro || p.description.en || '') : (p.description || '');

  const DEFAULT_IMAGE = '/images/placeholder.jpg';
  const mainImage = p.main_image || DEFAULT_IMAGE;
  const allImages = p.images && p.images.length > 0 ? p.images : [mainImage];

  return {
    id: p.id,
    slug: p.slug,
    name: nameStr,
    price: p.price_numeric ? parseFloat(p.price_numeric) : 0,
    originalPrice: p.original_price_numeric ? parseFloat(p.original_price_numeric) : undefined,
    description: descStr,
    image: mainImage,
    images: allImages,
    stock_quantity: p.stock_quantity || 0,
    weight: p.weight || 0.5,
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
    brand: p.brand || p.metadata?.producer || 'WeVino',
    metadata: parseJSONB(p.metadata) || undefined,
  };
};

const PUBLIC_PRODUCT_COLUMNS = 'id, slug, name, brand, price_numeric, original_price_numeric, description, main_image, images, stock_quantity, weight, length_mm, width_mm, height_mm, is_active, variants, advantages, usage_signs, specs_summary, badge, metadata';

const getCachedProducts = unstable_cache(
  async (): Promise<Product[]> => {
    if (!isSupabaseAdminConfigured) {
      return WEVINO_PRODUCTS;
    }

    const { data, error } = await supabaseAdmin
      .from('products')
      .select(PUBLIC_PRODUCT_COLUMNS)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error || !data || data.length === 0) {
      if (error) console.error('Error fetching products:', error);
      return WEVINO_PRODUCTS;
    }

    return data.map(mapProduct);
  },
  ['public-products-list-wevino-v1'],
  {
    revalidate: 86400, // 24 hours cache
    tags: ['products']
  }
);

export async function getProductsServer(): Promise<Product[]> {
  return getCachedProducts();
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

    const { data, error } = await supabaseAdmin
      .from('products')
      .select(PUBLIC_PRODUCT_COLUMNS)
      .eq('slug', slug)
      .single();

    if (error || !data) {
      return fallback;
    }

    return mapProduct(data);
  },
  ['product-by-slug-wevino-v1'],
  {
    revalidate: 86400, // 24 hours cache
    tags: ['products']
  }
);

export async function getProductBySlugServer(slug: string): Promise<Product | null> {
  return getCachedProductBySlug(slug);
}

import { getActiveVideosServer } from './admin-videos';

const getCachedPublicInfluencers = unstable_cache(
  async (): Promise<ProductVideo[]> => {
    return getActiveVideosServer();
  },
  ['public-influencers-list-v3'],
  {
    revalidate: 86400, // 24h, invalidat prin revalidateTag('videos') din admin
    tags: ['videos', 'influencers']
  }
);

export async function getPublicInfluencers(): Promise<ProductVideo[]> {
  return getCachedPublicInfluencers();
}

async function deleteImageFromAnyStorage(urlOrKey: string) {
  if (!urlOrKey) return;
  try {
    if (urlOrKey.includes('media.primeratop.ro/')) {
      const key = urlOrKey.split('media.primeratop.ro/')[1]?.split('#')[0].split('?')[0];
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

    revalidateTag('products', 'max');
    revalidatePath('/ro', 'page');
    revalidatePath('/en', 'page');
    revalidatePath('/ro/shop', 'page');
    revalidatePath('/en/shop', 'page');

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

    const isNew = productData.id === 'nou' || !productData.id;
    let oldProduct: any = null;
    if (!isNew) {
      const { data } = await supabaseAdmin.from('products').select('*').eq('id', productData.id).single();
      oldProduct = data;
    }

    const filesToDelete: string[] = [];

    let mainImageUrl = productData.image || null;

    // 1. Upload Main Image to Cloudflare R2
    const mainImageFile = formData.get('mainImage') as File | null;
    if (mainImageFile) {
      if (oldProduct && oldProduct.main_image) {
        await deleteImageFromAnyStorage(oldProduct.main_image);
      }
      const ext = mainImageFile.name.split('.').pop() || 'webp';
      const r2Key = `products/main/${Date.now()}_main.${ext}`;
      const buffer = Buffer.from(await mainImageFile.arrayBuffer());
      const { publicUrl } = await uploadBufferToR2(r2Key, buffer, mainImageFile.type || 'image/webp');
      mainImageUrl = publicUrl;
    }

    // 2. Upload Variant Images & Map Variants
    const finalVariants = [];
    for (const v of variantsData) {
      let vImageUrl = v.image || null;
      const vFile = formData.get(`variantImage_${v.id}`) as File | null;
      if (vFile) {
        if (oldProduct) {
          const oldVariants = parseJSONB(oldProduct.variants);
          const oldVar = oldVariants?.options?.find((opt:any) => opt.id === v.id);
          if (oldVar && oldVar.image) {
            await deleteImageFromAnyStorage(oldVar.image);
          }
        }
        const ext = vFile.name.split('.').pop() || 'webp';
        const r2Key = `products/variants/${Date.now()}_var_${v.id}.${ext}`;
        const buffer = Buffer.from(await vFile.arrayBuffer());
        const { publicUrl } = await uploadBufferToR2(r2Key, buffer, vFile.type || 'image/webp');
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
      name: { ro: productData.name || 'Produs Nou', en: productData.name || 'New Product' },
      slug,
      price_numeric: parseFloat(productData.price) || 0,
      original_price_numeric: productData.originalPrice ? parseFloat(productData.originalPrice) : null,
      stock_quantity: parseInt(productData.inventory) || 0,
      weight: parseFloat(productData.weight) || 0.5,
      length_mm: parseInt(productData.length_mm) || 100,
      width_mm: parseInt(productData.width_mm) || 100,
      height_mm: parseInt(productData.height_mm) || 100,
      description: { ro: productData.description || '', en: productData.description || '' },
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

    revalidateTag('products', 'max');
    revalidatePath('/ro', 'page');
    revalidatePath('/en', 'page');
    revalidatePath('/ro/shop', 'page');
    revalidatePath('/en/shop', 'page');

    return { success: true };
  } catch (error: any) {
    console.error('Error saving product:', error);
    return { success: false, error: error.message };
  }
}

