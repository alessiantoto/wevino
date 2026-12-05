'use server';

import { createClient } from '@/utils/supabase/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { revalidatePath, revalidateTag } from 'next/cache';
import { Product } from '@/lib/api';
import { isAdminAuthorized } from './admin-auth';
import { uploadBufferToR2, deleteFromR2 } from '@/lib/r2';

export async function updateProductAdmin(product: Partial<Product> & { id: string }) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  // Format the product for the DB
  const updateData: any = {};

  if (product.name !== undefined) updateData.name = typeof product.name === 'string' ? { ro: product.name, en: product.name } : product.name;
  if (product.slug !== undefined) updateData.slug = product.slug;
  if (product.price !== undefined) updateData.price_numeric = product.price;
  if (product.originalPrice !== undefined) updateData.original_price_numeric = product.originalPrice;
  if (product.description !== undefined) updateData.description = typeof product.description === 'string' ? { ro: product.description, en: product.description } : product.description;
  if (product.image !== undefined) updateData.main_image = product.image;
  if (product.images !== undefined) {
    updateData.images = product.images;
    if (product.images.length > 0) {
      updateData.main_image = product.images[0];
    } else {
      updateData.main_image = null;
    }
  } if (product.stock_quantity !== undefined) updateData.stock_quantity = product.stock_quantity;
  if (product.weight !== undefined) updateData.weight = product.weight;
  if (product.length_mm !== undefined) updateData.length_mm = product.length_mm;
  if (product.width_mm !== undefined) updateData.width_mm = product.width_mm;
  if (product.height_mm !== undefined) updateData.height_mm = product.height_mm;
  if (product.is_active !== undefined) updateData.is_active = product.is_active;
  if (product.variants !== undefined) updateData.variants = product.variants;
  if (product.bundleVariants !== undefined) updateData.bundleVariants = product.bundleVariants;
  if (product.advantages !== undefined) updateData.advantages = product.advantages;
  if (product.usage_signs !== undefined) updateData.usage_signs = product.usage_signs;
  if (product.specs !== undefined) updateData.specs_summary = product.specs;
  if (product.badge !== undefined) updateData.badge = product.badge;
  if (product.brand !== undefined) {
    updateData.brand = product.brand;
    if (updateData.specs_summary) {
      updateData.specs_summary.producer = product.brand;
    }
    if (updateData.metadata) {
      updateData.metadata.producer = product.brand;
    }
  } else if (product.specs?.producer !== undefined) {
    updateData.brand = product.specs.producer;
  }
  if (product.metadata !== undefined) updateData.metadata = product.metadata;

  // Check for deleted images to prevent ghost files (including variants)
  const { data: oldProduct } = await supabaseAdmin
    .from('products')
    .select('images, variants')
    .eq('id', product.id)
    .single();

  const { data, error } = await supabaseAdmin
    .from('products')
    .update(updateData)
    .eq('id', product.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating product:', error);
    throw new Error(error.message);
  }

  // Delete ghost files from storage (gallery & variants)
  if (oldProduct) {
    const deletedImages: string[] = [];

    // 1. Gallery images
    if (oldProduct.images && updateData.images) {
      const removedGallery = oldProduct.images.filter((oldImg: string) => !updateData.images.includes(oldImg));
      deletedImages.push(...removedGallery);
    }

    // 2. Variant images
    const oldVars = typeof oldProduct.variants === 'string' ? JSON.parse(oldProduct.variants || '{}') : (oldProduct.variants || {});
    const newVars = typeof updateData.variants === 'string' ? JSON.parse(updateData.variants || '{}') : (updateData.variants || {});
    if (oldVars?.options && newVars?.options) {
      const activeImages = new Set<string>();
      if (Array.isArray(updateData.images)) {
        updateData.images.forEach((img: string) => activeImages.add(img));
      }
      newVars.options.forEach((opt: any) => {
        if (opt.image) activeImages.add(opt.image);
      });

      oldVars.options.forEach((oldOpt: any) => {
        if (oldOpt.image && !activeImages.has(oldOpt.image)) {
          deletedImages.push(oldOpt.image);
        }
      });
    }

    if (deletedImages.length > 0) {
      await deleteFilesFromStorage(deletedImages);
    }
  }

  // Revalidate caching
  try {
    revalidateTag('products', 'max');
  } catch (e) {
    // Ignore if outside request context
  }
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/en/product/[slug]', 'page');
  revalidatePath('/ro/product/[slug]', 'page');
  revalidatePath('/en/shop', 'page');
  revalidatePath('/ro/shop', 'page');
  revalidatePath('/admin/products');
  if (product.slug) {
    revalidatePath(`/admin/products/${product.slug}`);
  }

  return { success: true, data };
}

export async function uploadProductImage(formData: FormData) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  const file = formData.get('file') as File;
  if (!file) {
    throw new Error('No file provided');
  }

  const fileExt = file.name.split('.').pop() || 'webp';
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;

  const folderId = formData.get('folderId') as string || 'uncategorized';
  const r2Key = `products/${folderId}/${fileName}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const contentType = file.type || (fileExt === 'webp' ? 'image/webp' : 'image/png');

  const { publicUrl } = await uploadBufferToR2(r2Key, buffer, contentType);

  return {
    success: true,
    url: publicUrl
  };
}

export async function deleteFilesFromStorage(urls: string[]) {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) throw new Error('Neautorizat');

    for (const url of urls) {
      if (url.includes('media.primeratop.ro/')) {
        const key = url.split('media.primeratop.ro/')[1]?.split('#')[0].split('?')[0];
        if (key) await deleteFromR2(key);
      } else if (url.includes('/public/products/')) {
        let path = url.split('/public/products/')[1]?.split('#')[0].split('?')[0];
        if (path) await supabaseAdmin.storage.from('products').remove([path]);
      }
    }
  } catch (e) {
    console.error('Failed to parse URLs for deletion', e);
  }
}

export async function deleteProductAdmin(id: string, imageUrls?: string[]) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  // Fetch product first to ensure all images (gallery + variants) are deleted from R2
  const { data: product } = await supabaseAdmin
    .from('products')
    .select('images, main_image, variants')
    .eq('id', id)
    .single();

  // 1. Delete the product from the database
  const { error: dbError } = await supabaseAdmin
    .from('products')
    .delete()
    .eq('id', id);

  if (dbError) {
    console.error('Error deleting product:', dbError);
    throw new Error(dbError.message);
  }

  // 2. Delete all associated images from storage (Cloudflare R2)
  const allImagesToDelete = new Set<string>(imageUrls || []);
  if (product) {
    if (product.main_image) allImagesToDelete.add(product.main_image);
    if (Array.isArray(product.images)) {
      product.images.forEach((img: string) => allImagesToDelete.add(img));
    }
    const vars = typeof product.variants === 'string' ? JSON.parse(product.variants || '{}') : (product.variants || {});
    if (vars?.options) {
      vars.options.forEach((opt: any) => {
        if (opt.image) allImagesToDelete.add(opt.image);
      });
    }
  }

  if (allImagesToDelete.size > 0) {
    await deleteFilesFromStorage(Array.from(allImagesToDelete));
  }

  revalidatePath('/admin/products');
  return { success: true };
}

export async function createProductAdmin(product: Partial<Product>) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  const rawName = typeof product.name === 'string' 
    ? product.name 
    : ((product.name as any)?.ro || (product.name as any)?.en || 'Produs Nou');

  const generatedSlug = (product.slug || rawName)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const slug = generatedSlug || `produs-${Date.now().toString().slice(-6)}`;

  const insertData: any = {
    slug,
    name: typeof product.name === 'string' ? { ro: product.name, en: product.name } : (product.name || { ro: rawName, en: rawName }),
    price_numeric: product.price ? Number(product.price) : 0,
    original_price_numeric: product.originalPrice ? Number(product.originalPrice) : null,
    description: typeof product.description === 'string' 
      ? { ro: product.description, en: product.description } 
      : (product.description || { ro: '', en: '' }),
    main_image: product.image || '/images/placeholder.jpg',
    images: product.images && product.images.length > 0 ? product.images : [product.image || '/images/placeholder.jpg'],
    stock_quantity: product.stock_quantity !== undefined ? Number(product.stock_quantity) : 10,
    weight: product.weight ? Number(product.weight) : 0.5,
    is_active: product.is_active !== undefined ? product.is_active : true,
    badge: product.badge || (product.metadata?.is_preorder ? 'PRECOMANDĂ' : null),
    brand: product.brand || 'Aceites Peset',
    advantages: product.advantages || null,
    usage_signs: product.usage_signs || null,
    metadata: {
      ...(product.metadata || {}),
      producer: product.brand || 'Aceites Peset'
    },
    specs_summary: product.specs || {
      producer: product.brand || 'Aceites Peset'
    },
  };

  const { data, error } = await supabaseAdmin
    .from('products')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error('Error creating product in admin:', error);
    throw new Error(error.message);
  }

  try {
    revalidateTag('products', 'max');
  } catch (e) {
    // Ignore outside request context
  }

  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/admin/products');
  revalidatePath('/en/shop', 'page');
  revalidatePath('/ro/shop', 'page');

  return { success: true, data };
}

export async function toggleProductFeaturedOnHome(productId: string, featured: boolean) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  const { data: currentProduct, error: fetchErr } = await supabaseAdmin
    .from('products')
    .select('metadata')
    .eq('id', productId)
    .single();

  if (fetchErr) throw new Error(fetchErr.message);

  const updatedMetadata = {
    ...(currentProduct.metadata || {}),
    featured_on_home: featured,
  };

  const { data, error: updateErr } = await supabaseAdmin
    .from('products')
    .update({ metadata: updatedMetadata })
    .eq('id', productId)
    .select()
    .single();

  if (updateErr) throw new Error(updateErr.message);

  try {
    revalidateTag('products', 'max');
  } catch (e) {
    // Ignore outside request context
  }

  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/admin/products');

  return { success: true, featured, data };
}
