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
    // 24h: invalidat instant prin revalidateTag('reviews') la orice modificare din admin.
    // Un TTL scurt (30 min) forța regenerarea ISR a tuturor paginilor de produs/shop la 30 min.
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
      .select('*, product:products(name, slug, main_image)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching public reviews:', error);
      return photoReviews;
    }

    const dbReviews = (data as any[]).map(r => ({
      ...r,
      product: {
        name: r.product?.name || 'Produs Primera Top',
        slug: r.product?.slug || '#',
        image: r.product?.main_image || ''
      }
    }));

    return [...photoReviews, ...dbReviews];
  },
  ['public-reviews-list'],
  {
    revalidate: 86400, // 24h, invalidat prin revalidateTag('reviews') din admin
    tags: ['reviews']
  }
);

export async function getPublicReviews() {
  return getCachedPublicReviews();
}

export async function getAllAdminReviews() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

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
        name: r.product?.name || 'Produs',
        slug: r.product?.slug || '#',
        image: r.product?.main_image || ''
      }
    };
  });
}

export async function updateReviewStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  const { data, error } = await supabaseAdmin
    .from('reviews')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  
  // Revalidate frontend caches so reviews appear immediately
  revalidateTag('reviews', 'max');
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/ro/reviews', 'page');
  revalidatePath('/en/reviews', 'page');
  
  return data;
}

export async function deleteReview(id: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  // 1. Preluăm recenzia pentru a afla ce imagini are atașate
  const { data: review } = await supabaseAdmin
    .from('reviews')
    .select('images')
    .eq('id', id)
    .single();

  // 2. Ștergem recenzia din baza de date
  const { error } = await supabaseAdmin
    .from('reviews')
    .delete()
    .eq('id', id);

  if (error) throw error;

  // 3. Ștergem imaginile din Supabase Storage (review-images bucket)
  if (review?.images && Array.isArray(review.images) && review.images.length > 0) {
    for (const img of review.images) {
      if (typeof img === 'string') {
        try {
          const urlParts = img.split('/review-images/');
          if (urlParts.length > 1) {
            const filePath = urlParts[1];
            await supabaseAdmin.storage.from('review-images').remove([filePath]);
          }
        } catch (e) {
          console.error("Failed to parse/delete image from storage", img);
        }
      }
    }
  }

  // Revalidate frontend caches
  revalidateTag('reviews', 'max');
  revalidatePath('/admin/reviews');
  return { success: true };
}

export async function updateAdminReview(id: string, data: any) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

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

  revalidateTag('reviews', 'max');
  revalidatePath('/admin/reviews');
  return { success: true };
}

export async function addReview(reviewData: any) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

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
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/ro/reviews', 'page');
  revalidatePath('/en/reviews', 'page');
  
  return data;
}
