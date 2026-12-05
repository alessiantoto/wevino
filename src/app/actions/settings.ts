"use server";

import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { revalidatePath, revalidateTag } from "next/cache";

import { unstable_cache } from 'next/cache';

const getCachedSiteSetting = unstable_cache(
  async (id: string): Promise<any> => {
    if (!isSupabaseAdminConfigured) return null;
    try {
      const { data, error } = await supabaseAdmin
        .from('store_settings')
        .select('value')
        .eq('key', id)
        .single();

      if (error || !data) return null;
      return data.value;
    } catch {
      return null;
    }
  },
  ['site-setting-cache-wevino'],
  {
    revalidate: 86400, // 24h cache
    tags: ['settings']
  }
);

// Direct DB fetch via cache
export async function getSiteSetting(id: string): Promise<any> {
  return getCachedSiteSetting(id);
}

export async function updateSiteSetting(id: string, value: any) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const { data, error } = await supabaseAdmin
    .from('store_settings')
    .upsert({
      key: id,
      value
    })
    .select()
    .single();

  if (error) {
    console.error("Error updating site setting:", error);
    throw new Error(error.message);
  }

  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  return data.value;
}

export async function uploadPromoImage(formData: FormData) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const file = formData.get('file') as File;
  if (!file) throw new Error('No file provided');

  const fileExt = file.name.split('.').pop();
  const fileName = `promo-${Date.now()}.${fileExt}`;
  const filePath = `promotie/${fileName}`;

  const { error } = await supabaseAdmin.storage
    .from('marketing')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) throw new Error(error.message);

  const { data: publicUrlData } = supabaseAdmin.storage
    .from('marketing')
    .getPublicUrl(filePath);

  return { success: true, url: publicUrlData.publicUrl };
}

export async function deletePromoImage(filePath: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) return { success: false };

  try {
    await supabaseAdmin.storage.from('marketing').remove([filePath]);
    return { success: true };
  } catch (e) {
    return { success: false };
  }
}
