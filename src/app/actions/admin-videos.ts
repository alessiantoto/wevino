"use server";

import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { revalidatePath, revalidateTag } from 'next/cache';
import type { ProductVideo } from "@/lib/api";

/**
 * Clean up physical video file from Supabase Storage (prevents orphan files)
 * Supports both 'videos' and legacy 'influencers' buckets
 */
export async function deleteVideoFromStorage(videoUrl: string) {
  try {
    const isAuth = await isAdminAuthorized();
    if (!isAuth) throw new Error("Unauthorized");

    if (!videoUrl) return;

    let bucketName = '';
    let filePath = '';

    if (videoUrl.includes('/public/videos/')) {
      bucketName = 'videos';
      filePath = videoUrl.split('/public/videos/')[1];
    } else if (videoUrl.includes('/public/influencers/')) {
      bucketName = 'influencers';
      filePath = videoUrl.split('/public/influencers/')[1];
    } else {
      // Not stored in Supabase Storage (e.g. static local video /videos/...)
      return;
    }

    if (bucketName && filePath) {
      filePath = decodeURIComponent(filePath.split('#')[0].split('?')[0]);
      
      const { error: storageError } = await supabaseAdmin.storage
        .from(bucketName)
        .remove([filePath]);

      if (storageError) {
        console.error(`❌ [STORAGE] Error deleting video from ${bucketName}:`, storageError);
      } else {
        console.log(`🗑️ [STORAGE] Successfully deleted video file from ${bucketName}:`, filePath);
      }
    }
  } catch (e) {
    console.error('Failed to parse video URL for storage deletion', e);
  }
}

/**
 * Generate Signed Upload URL for direct upload to 'videos' bucket
 */
export async function getSignedVideoUploadUrl(fileName: string, contentType: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const fileExtension = fileName.split('.').pop()?.toLowerCase();
  const supportedVideo = contentType === 'video/mp4' || contentType === 'video/webm'
    || fileExtension === 'mp4' || fileExtension === 'webm' || fileExtension === 'mov';
    
  if (!supportedVideo) {
    throw new Error('Incompatible format. Please upload an MP4, MOV, or WebM video.');
  }

  const fileExt = fileExtension || 'mp4';
  const newFileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `reels/${newFileName}`;

  // Check / create 'videos' bucket as public
  const { data: videoBucket } = await supabaseAdmin.storage.getBucket('videos');
  if (!videoBucket) {
    await supabaseAdmin.storage.createBucket('videos', { public: true });
  }

  const { data, error } = await supabaseAdmin.storage
    .from('videos')
    .createSignedUploadUrl(filePath);

  if (error || !data) {
    throw new Error(error?.message || "Could not generate upload URL");
  }

  const { data: { publicUrl } } = supabaseAdmin.storage
    .from('videos')
    .getPublicUrl(filePath);

  return {
    success: true,
    signedUrl: data.signedUrl,
    token: data.token,
    path: data.path,
    publicUrl
  };
}

/**
 * Fetch all videos for the Admin panel
 */
export async function getAdminVideos(): Promise<ProductVideo[]> {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error('Unauthorized');

  try {
    const { data, error } = await supabaseAdmin
      .from('product_videos')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admin videos from product_videos:', error);
      return [];
    }

    return (data || []) as ProductVideo[];
  } catch (e) {
    console.error('Failed to load videos:', e);
    return [];
  }
}

import { unstable_cache } from 'next/cache';

const getCachedActiveVideos = unstable_cache(
  async (): Promise<ProductVideo[]> => {
    if (!isSupabaseAdminConfigured) return [];
    try {
      const { data, error } = await supabaseAdmin
        .from('product_videos')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching active videos:', error);
        return [];
      }

      return (data || []) as ProductVideo[];
    } catch (e) {
      console.error('Failed to load active videos:', e);
      return [];
    }
  },
  ['public-active-videos-wevino-v1'],
  {
    revalidate: 86400, // 24 hours cache
    tags: ['videos']
  }
);

/**
 * Fetch active videos for Frontend (Homepage Video Carousel)
 */
export async function getActiveVideosServer(): Promise<ProductVideo[]> {
  return getCachedActiveVideos();
}

/**
 * Add a new video to the product_videos table
 */
export async function addAdminVideo(data: {
  name: string;
  video_url: string;
  display_order?: number;
  is_active?: boolean;
}) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const { data: inserted, error } = await supabaseAdmin
    .from('product_videos')
    .insert([{
      name: data.name.trim(),
      video_url: data.video_url,
      display_order: data.display_order ?? 0,
      is_active: data.is_active ?? true
    }])
    .select()
    .single();

  if (error) {
    console.error('Error adding video to product_videos:', error);
    throw new Error(error.message);
  }

  revalidateTag('videos', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  revalidatePath('/admin/videos');
  return { success: true, video: inserted as ProductVideo };
}

/**
 * Edit video (name, video_url, is_active, display_order)
 * Deletes old file from storage if video_url was replaced.
 */
export async function updateAdminVideo(id: number, data: Partial<ProductVideo>) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  // If video_url changed, delete the old file from storage
  if (data.video_url) {
    const { data: oldVideo } = await supabaseAdmin
      .from('product_videos')
      .select('video_url')
      .eq('id', id)
      .maybeSingle();

    if (oldVideo?.video_url && oldVideo.video_url !== data.video_url) {
      await deleteVideoFromStorage(oldVideo.video_url);
    }
  }

  const { error } = await supabaseAdmin
    .from('product_videos')
    .update(data)
    .eq('id', id);

  if (error) {
    console.error('Error updating video:', error);
    throw new Error(error.message);
  }

  revalidateTag('videos', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  revalidatePath('/admin/videos');
  return { success: true };
}

/**
 * Permanently delete video: cleans up physical file from Storage and row from DB
 */
export async function deleteAdminVideo(id: number, videoUrl?: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  let urlToDelete = videoUrl;

  if (!urlToDelete) {
    const { data: existing } = await supabaseAdmin
      .from('product_videos')
      .select('video_url')
      .eq('id', id)
      .maybeSingle();

    if (existing?.video_url) {
      urlToDelete = existing.video_url;
    }
  }

  if (urlToDelete) {
    await deleteVideoFromStorage(urlToDelete);
  }

  const { error } = await supabaseAdmin
    .from('product_videos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting video from DB:', error);
    throw new Error(error.message);
  }

  revalidateTag('videos', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  revalidatePath('/admin/videos');
  return { success: true };
}

/**
 * Reorder videos: updates display_order for each item
 */
export async function reorderAdminVideos(updates: { id: number; display_order: number }[]) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const promises = updates.map(u => 
    supabaseAdmin
      .from('product_videos')
      .update({ display_order: u.display_order })
      .eq('id', u.id)
  );

  const results = await Promise.all(promises);
  const failed = results.find(r => r.error);
  if (failed?.error) {
    console.error('Error reordering videos:', failed.error);
    throw new Error(failed.error.message);
  }

  revalidateTag('videos', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  revalidatePath('/admin/videos');
  return { success: true };
}
