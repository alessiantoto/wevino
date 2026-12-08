"use server";

import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';

import { CUSTOMER_PHOTOS } from '@/lib/data/customer-photos';

const getCachedReviewsStats = unstable_cache(
  async (): Promise<{ count: number; average: number }> => {
    if (!isSupabaseAdminConfigured) {
      return { count: 48, average: 4.9 };
    }
    try {
      const { count, error } = await supabaseAdmin
        .from('reviews')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'approved');

      const { data: ratings, error: rError } = await supabaseAdmin
        .from('reviews')
        .select('rating')
        .eq('status', 'approved');

      if (error || rError) throw error || rError;

      const dbRatings = ratings?.map((r: any) => r.rating || 5) || [];
      const photoRatings = CUSTOMER_PHOTOS.map(cp => cp.rating);
      const allRatings = [...dbRatings, ...photoRatings];

      const total = allRatings.reduce((acc: number, r: number) => acc + r, 0);
      const avg = allRatings.length ? (total / allRatings.length).toFixed(1) : "5.0";

      return {
        count: (count || 0) + CUSTOMER_PHOTOS.length,
        average: parseFloat(avg)
      };
    } catch (error: any) {
      return { count: CUSTOMER_PHOTOS.length || 24, average: 5.0 };
    }
  },
  ['public-reviews-stats'],
  {
    // 24h: invalidated instantly via revalidateTag('reviews') on admin edits.
    // A short TTL (30 min) would force ISR regeneration of all product/shop pages every 30 min.
    revalidate: 86400,
    tags: ['reviews']
  }
);

export async function getPublicReviewsStats() {
  return getCachedReviewsStats();
}

// Cached public reviews for frontend (homepage, reviews page)
const getCachedPublicReviews = unstable_cache(
  async () => {
    const photoReviews = CUSTOMER_PHOTOS.map((cp, idx) => ({
      id: cp.id,
      customer_name: cp.customerName,
      comment: cp.comment,
      rating: cp.rating,
      status: 'approved',
      image_url: cp.image,
      created_at: new Date(Date.now() - (idx + 1) * 86400000 * 2).toISOString(),
      dish_name: cp.dishName,
      tag: cp.tag,
      product: {
        name: cp.productName,
        slug: cp.productSlug,
        image: cp.image
      }
    }));

    if (!isSupabaseAdminConfigured) {
      return photoReviews;
    }

    const { data, error } = await supabaseAdmin
      .from('reviews')
      .select('id, product_id, author_name, rating, title, comment, photos, verified_purchase, status, locale, created_at, product:products(name, slug, main_image)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching public reviews:', error);
      return photoReviews;
    }

    const dbReviews = (data as any[]).map(r => ({
      id: r.id,
      product_id: r.product_id,
      author_name: r.author_name,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      photos: r.photos,
      verified_purchase: r.verified_purchase,
      status: r.status,
      locale: r.locale,
      created_at: r.created_at,
      product: {
        name: r.product?.name || 'WeVino Wine',
        slug: r.product?.slug || '#',
        image: r.product?.main_image || ''
      }
    }));

    return [...photoReviews, ...dbReviews];
  },
  ['public-reviews-list'],
  {
    revalidate: 86400, // 24h, invalidated via revalidateTag('reviews') from admin
    tags: ['reviews']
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
  
  // Revalidate frontend caches so reviews appear immediately
  revalidateTag('reviews', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  revalidatePath('/fr/reviews', 'page');
  revalidatePath('/nl/reviews', 'page');
  revalidatePath('/en/reviews', 'page');
  revalidatePath('/de/reviews', 'page');
  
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

  // Revalidate frontend caches
  revalidateTag('reviews', 'max');
  revalidatePath('/admin/reviews');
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

  revalidateTag('reviews', 'max');
  revalidatePath('/admin/reviews');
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
  
  // Revalidate frontend caches
  revalidateTag('reviews', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  revalidatePath('/fr/reviews', 'page');
  revalidatePath('/nl/reviews', 'page');
  revalidatePath('/en/reviews', 'page');
  revalidatePath('/de/reviews', 'page');
  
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
