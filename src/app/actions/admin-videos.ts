"use server";

import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { revalidatePath, revalidateTag } from 'next/cache';
import type { ProductVideo } from "@/lib/api";

/**
 * 🗑️ Curăță fișierul fizic dintr-un bucket Supabase Storage (fără fișiere fantomă)
 * Suportă atât bucket-ul nou 'videos' cât și vechiul 'influencers'
 */
export async function deleteVideoFromStorage(videoUrl: string) {
  try {
    const isAuth = await isAdminAuthorized();
    if (!isAuth) throw new Error("Neautorizat");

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
      // Nu este stocat în supabase storage (ex: video static local /videos/...)
      return;
    }

    if (bucketName && filePath) {
      filePath = decodeURIComponent(filePath.split('#')[0].split('?')[0]);
      
      const { error: storageError } = await supabaseAdmin.storage
        .from(bucketName)
        .remove([filePath]);

      if (storageError) {
        console.error(`❌ [STORAGE] Eroare la ștergerea videoclipului din ${bucketName}:`, storageError);
      } else {
        console.log(`🗑️ [STORAGE] Fișier video șters cu succes din ${bucketName}:`, filePath);
      }
    }
  } catch (e) {
    console.error('Failed to parse video URL for storage deletion', e);
  }
}

/**
 * 🎥 Generare Signed Upload URL pentru upload direct securizat în bucket-ul 'videos'
 */
export async function getSignedVideoUploadUrl(fileName: string, contentType: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Neautorizat");

  const fileExtension = fileName.split('.').pop()?.toLowerCase();
  const supportedVideo = contentType === 'video/mp4' || contentType === 'video/webm'
    || fileExtension === 'mp4' || fileExtension === 'webm' || fileExtension === 'mov';
    
  if (!supportedVideo) {
    throw new Error('Format incompatibil. Încarcă un video MP4, MOV sau WebM.');
  }

  const fileExt = fileExtension || 'mp4';
  const newFileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `reels/${newFileName}`;

  // Verifică / creează bucket-ul 'videos' ca fiind public
  const { data: videoBucket } = await supabaseAdmin.storage.getBucket('videos');
  if (!videoBucket) {
    await supabaseAdmin.storage.createBucket('videos', { public: true });
  }

  const { data, error } = await supabaseAdmin.storage
    .from('videos')
    .createSignedUploadUrl(filePath);

  if (error || !data) {
    throw new Error(error?.message || "Nu s-a putut genera URL-ul de upload");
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
 * 📋 Preluare toate videoclipurile pentru panoul Admin
 */
export async function getAdminVideos(): Promise<ProductVideo[]> {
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
 * 🌟 Preluare videoclipuri active pentru Frontend (Homepage Carusel Rețete)
 */
export async function getActiveVideosServer(): Promise<ProductVideo[]> {
  return getCachedActiveVideos();
}

/**
 * ➕ Adăugare videoclip nou în tabelul product_videos
 */
export async function addAdminVideo(data: {
  name: string;
  video_url: string;
  display_order?: number;
  is_active?: boolean;
}) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Neautorizat");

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
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/admin/videos');
  return { success: true, video: inserted as ProductVideo };
}

/**
 * ✏️ Editare videoclip (nume, video_url, is_active, display_order)
 * Șterge vechiul fișier din storage dacă video_url a fost înlocuit!
 */
export async function updateAdminVideo(id: number, data: Partial<ProductVideo>) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Neautorizat");

  // Dacă s-a schimbat video_url, ștergem vechiul fișier din storage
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
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/admin/videos');
  return { success: true };
}

/**
 * 🗑️ Ștergere definitivă videoclip: curăță fișierul fizic din Storage și rândul din baza de date
 */
export async function deleteAdminVideo(id: number, videoUrl?: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Neautorizat");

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
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/admin/videos');
  return { success: true };
}

/**
 * ↕️ Reordonare videoclipuri: actualizează display_order pentru fiecare element
 */
export async function reorderAdminVideos(updates: { id: number; display_order: number }[]) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Neautorizat");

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
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/admin/videos');
  return { success: true };
}
