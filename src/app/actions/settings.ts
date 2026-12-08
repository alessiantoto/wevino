"use server";

import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";
import { revalidatePath, unstable_cache, updateTag } from "next/cache";

import { isR2Configured, uploadBufferToR2 } from "@/lib/r2";
import { safeDeleteMediaUrls } from "@/lib/media-cleanup";

const PUBLIC_STORE_SETTING_KEYS = new Set<string>([
  "shipping_config",
  "cookie_consent_enabled",
  "popup_config",
  "active_promotion",
  "checkout_controls",
]);

const getCachedSiteSetting = unstable_cache(
  async (id: string): Promise<any> => {
    if (!isSupabaseAdminConfigured) return null;
    try {
      const { data, error } = await supabaseAdmin
        .from('store_settings')
        .select('value')
        .eq('key', id)
        .maybeSingle();

      if (error || !data) return null;
      return data.value;
    } catch {
      return null;
    }
  },
  ['site-setting-cache-wevino'],
  {
    revalidate: 3600,
    tags: ['settings', 'store_settings']
  }
);

// Direct DB fetch via cache — restricts non-public keys to authorized admins
export async function getSiteSetting(id: string): Promise<any> {
  if (!PUBLIC_STORE_SETTING_KEYS.has(id)) {
    const isAuth = await isAdminAuthorized();
    if (!isAuth) {
      return null;
    }
  }
  return getCachedSiteSetting(id);
}

export async function updateSiteSetting(id: string, value: any) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  let oldPromoImage: string | null = null;
  if (id === 'active_promotion') {
    const { data: existingPromo } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'active_promotion')
      .maybeSingle();
    const prevImg = existingPromo?.value && typeof existingPromo.value === 'object' ? (existingPromo.value as any).image : null;
    const nextImg = value && typeof value === 'object' ? value.image : null;
    if (prevImg && prevImg !== nextImg) {
      oldPromoImage = prevImg;
    }
  }

  const { data, error } = await supabaseAdmin
    .from('store_settings')
    .upsert({
      key: id,
      value,
      updated_at: new Date().toISOString()
    }, { onConflict: 'key' })
    .select()
    .single();

  if (error) {
    console.error("Error updating site setting:", error);
    throw new Error(error.message);
  }

  if (oldPromoImage) {
    await safeDeleteMediaUrls([oldPromoImage]);
  }

  updateTag('settings');
  updateTag('store_settings');
  revalidatePath('/', 'layout');
  revalidatePath('/[locale]', 'layout');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  return data.value;
}

export async function uploadPromoImage(formData: FormData) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const file = formData.get('file') as File;
  if (!file) throw new Error('No file provided');

  const { validateImageUpload } = await import('@/lib/security');
  const { ext, contentType } = validateImageUpload(file);
  const fileName = `promo-${Date.now()}.${ext}`;
  const filePath = `promotie/${fileName}`;

  if (isR2Configured) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const { publicUrl } = await uploadBufferToR2(filePath, buffer, contentType);
    return { success: true, url: publicUrl };
  }

  const { error } = await supabaseAdmin.storage
    .from('marketing')
    .upload(filePath, file, {
      contentType,
      cacheControl: '3600',
      upsert: false
    });

  if (error) throw new Error(error.message);

  const { data: publicUrlData } = supabaseAdmin.storage
    .from('marketing')
    .getPublicUrl(filePath);

  return { success: true, url: publicUrlData.publicUrl };
}

export async function deletePromoImage(urlOrPath: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) return { success: false };

  try {
    if (!urlOrPath) return { success: true };
    if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://') || urlOrPath.startsWith('promotie/')) {
      await safeDeleteMediaUrls([urlOrPath]);
    } else {
      await supabaseAdmin.storage.from('marketing').remove([urlOrPath]);
    }
    return { success: true };
  } catch (e) {
    return { success: false };
  }
}
