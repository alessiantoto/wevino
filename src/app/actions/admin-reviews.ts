"use server";

import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';

export interface PublicReviewItem {
  id: string;
  product_id: string | null;
  customer_name: string;
  rating: number;
  title: string | null;
  comment: string;
  images: string[];
  is_verified_buyer: boolean;
  locale: string | null;
  created_at: string;
  product: {
    name: string | Record<string, string>;
    slug: string;
    image: string;
  } | null;
}

function revalidatePublicReviewPages() {
  revalidateTag('reviews', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  revalidatePath('/admin/reviews');
}

const getCachedReviewsStats = unstable_cache(
  async (): Promise<{ count: number; average: number }> => {
    if (!isSupabaseAdminConfigured) {
      return { count: 0, average: 0 };
    }
    try {
      const { data: ratings, error } = await supabaseAdmin
        .from('reviews')
        .select('rating')
        .eq('status', 'approved');

      if (error) throw error;

      const list = Array.isArray(ratings) ? ratings : [];
      if (list.length === 0) {
        return { count: 0, average: 0 };
      }

      const sum = list.reduce((acc: number, r: { rating?: number }) => acc + (Number(r.rating) || 5), 0);
      return {
        count: list.length,
        average: Number((sum / list.length).toFixed(1)),
      };
    } catch {
      return { count: 0, average: 0 };
    }
  },
  ['public-reviews-stats-v2'],
  {
    revalidate: 86400,
    tags: ['reviews'],
  }
);

export async function getPublicReviewsStats() {
  return getCachedReviewsStats();
}

// Cached public reviews for frontend (homepage, product pages) — strictly real approved Supabase reviews
const getCachedPublicReviews = unstable_cache(
  async (): Promise<PublicReviewItem[]> => {
    if (!isSupabaseAdminConfigured) {
      return [];
    }

    try {
      const { data, error } = await supabaseAdmin
        .from('reviews')
        .select('id, product_id, customer_name, rating, title, comment, image_url, images, is_verified_buyer, status, locale, created_at, product:products(name, slug, main_image)')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(36);

      if (error) {
        console.error('Error fetching public reviews:', error);
        return [];
      }

      return ((data || []) as Array<{
        id: string;
        product_id?: string | null;
        customer_name?: string | null;
        rating?: number | null;
        title?: string | null;
        comment?: string | null;
        image_url?: string | null;
        images?: unknown;
        is_verified_buyer?: boolean | null;
        locale?: string | null;
        created_at: string;
        product?:
          | { name?: string | Record<string, string>; slug?: string; main_image?: string | null }
          | Array<{ name?: string | Record<string, string>; slug?: string; main_image?: string | null }>
          | null;
      }>).map((r) => {
        const imgs: string[] = [];
        if (typeof r.image_url === 'string' && r.image_url.trim()) {
          imgs.push(r.image_url.trim());
        }
        if (Array.isArray(r.images)) {
          for (const img of r.images) {
            if (typeof img === 'string' && img.trim() && !imgs.includes(img.trim())) {
              imgs.push(img.trim());
            }
          }
        }

        const rawProd = Array.isArray(r.product) ? r.product[0] : r.product;
        return {
          id: String(r.id),
          product_id: r.product_id || null,
          customer_name: String(r.customer_name || 'Client WeVino'),
          rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
          title: r.title ? String(r.title) : null,
          comment: String(r.comment || ''),
          images: imgs,
          is_verified_buyer: Boolean(r.is_verified_buyer),
          locale: r.locale ? String(r.locale) : null,
          created_at: String(r.created_at),
          product: rawProd?.slug
            ? {
                name: rawProd.name || 'WeVino',
                slug: String(rawProd.slug),
                image: String(rawProd.main_image || ''),
              }
            : null,
        };
      });
    } catch {
      return [];
    }
  },
  ['public-reviews-list-v2'],
  {
    revalidate: 86400,
    tags: ['reviews'],
  }
);

export async function getPublicReviews() {
  return getCachedPublicReviews();
}

export async function getAllAdminReviews() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('reviews')
    .select('*, product:products(name, slug, main_image)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching admin reviews:', error);
    return [];
  }

  return (data as any[]).map(r => {
    let normalizedImages: string[] = [];
    if (r.image_url && typeof r.image_url === 'string' && r.image_url.trim()) {
      normalizedImages.push(r.image_url.trim());
    }
    if (r.images) {
      if (Array.isArray(r.images)) {
        r.images.forEach((img: any) => {
          if (typeof img === 'string' && img.trim() && !normalizedImages.includes(img.trim())) {
            normalizedImages.push(img.trim());
          }
        });
      } else if (typeof r.images === 'string') {
        try {
          const parsed = JSON.parse(r.images);
          if (Array.isArray(parsed)) {
            parsed.forEach((img: any) => {
              if (typeof img === 'string' && img.trim() && !normalizedImages.includes(img.trim())) {
                normalizedImages.push(img.trim());
              }
            });
          } else if (r.images.trim() && !normalizedImages.includes(r.images.trim())) {
            normalizedImages.push(r.images.trim());
          }
        } catch {
          if (r.images.trim() && !normalizedImages.includes(r.images.trim())) {
            normalizedImages.push(r.images.trim());
          }
        }
      }
    }

    return {
      ...r,
      images: normalizedImages,
      product: {
        name: r.product?.name || 'Wine',
        slug: r.product?.slug || '#',
        image: r.product?.main_image || ''
      }
    };
  });
}

export async function updateReviewStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('reviews')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  revalidatePublicReviewPages();
  return data;
}

import { isR2Configured, uploadBufferToR2 } from '@/lib/r2';
import { safeDeleteMediaUrls } from '@/lib/media-cleanup';

export async function deleteReview(id: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  // 1. Fetch review to identify attached images
  const { data: review } = await supabaseAdmin
    .from('reviews')
    .select('image_url, images')
    .eq('id', id)
    .single();

  // 2. Delete review from database
  const { error } = await supabaseAdmin
    .from('reviews')
    .delete()
    .eq('id', id);

  if (error) throw error;

  // 3. Delete attached images from Cloudflare R2 or Supabase Storage
  const toDelete: string[] = [];
  if (review?.image_url) toDelete.push(review.image_url);
  if (review?.images && Array.isArray(review.images)) {
    for (const img of review.images) {
      if (typeof img === 'string') toDelete.push(img);
    }
  }
  if (toDelete.length > 0) {
    await safeDeleteMediaUrls(toDelete);
  }

  revalidatePublicReviewPages();
  return { success: true };
}

export async function updateAdminReview(id: string, data: any) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  let oldImageUrl: string | null = null;
  if (data.image_url !== undefined) {
    const { data: oldRow } = await supabaseAdmin
      .from('reviews')
      .select('image_url')
      .eq('id', id)
      .maybeSingle();
    if (oldRow?.image_url && oldRow.image_url !== data.image_url) {
      oldImageUrl = oldRow.image_url;
    }
  }

  const { error } = await supabaseAdmin
    .from('reviews')
    .update({
      customer_name: data.customer_name,
      comment: data.comment,
      rating: data.rating,
      status: data.status,
      image_url: data.image_url !== undefined ? data.image_url : undefined,
    })
    .eq('id', id);

  if (error) {
    console.error('Error updating admin review:', error);
    throw error;
  }

  if (oldImageUrl) {
    await safeDeleteMediaUrls([oldImageUrl]);
  }

  revalidatePublicReviewPages();
  return { success: true };
}

export async function addReview(reviewData: any) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const payload = {
    status: 'approved',
    is_verified_buyer: true,
    ...reviewData,
  };

  const { data, error } = await supabaseAdmin
    .from('reviews')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;

  revalidatePublicReviewPages();
  return data;
}

export async function uploadAdminReviewImage(formData: FormData): Promise<string> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const file = formData.get('file') as File | null;
  if (!file) throw new Error('No file selected');

  const { validateImageUpload } = await import('@/lib/security');
  const { ext, contentType } = validateImageUpload(file, 8 * 1024 * 1024);
  const filePath = `reviews/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  if (isR2Configured) {
    const { publicUrl } = await uploadBufferToR2(filePath, buffer, contentType);
    return publicUrl;
  }

  const { error: uploadError } = await supabaseAdmin.storage
    .from('products')
    .upload(filePath, buffer, {
      contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) throw new Error(uploadError.message);

  const { data: { publicUrl } } = supabaseAdmin.storage
    .from('products')
    .getPublicUrl(filePath);

  return publicUrl;
}
