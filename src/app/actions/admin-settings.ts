'use server';

import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from '@/lib/ratelimit';
import { signScopedToken, timingSafeEqualStrings } from '@/lib/security';
import { isR2Configured, uploadBufferToR2 } from '@/lib/r2';
import { auditAndCleanR2Orphans, safeDeleteMediaUrls, type OrphanAuditResult } from '@/lib/media-cleanup';

const getCachedGlobalSettings = unstable_cache(
  async (): Promise<{ maintenance_mode: boolean; maintenance_end_date: string | null; exchange_rates: Record<string, number> | null }> => {
    if (!isSupabaseAdminConfigured) {
      return { maintenance_mode: false, maintenance_end_date: null, exchange_rates: null };
    }
    try {
      const { data, error } = await supabaseAdmin
        .from('global_settings')
        .select('maintenance_mode, maintenance_end_date, exchange_rates')
        .eq('id', 1)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return { maintenance_mode: false, maintenance_end_date: null, exchange_rates: null };
        console.error('Error fetching global settings:', error);
        return { maintenance_mode: false, maintenance_end_date: null, exchange_rates: null };
      }

      return {
        maintenance_mode: data?.maintenance_mode || false,
        maintenance_end_date: data?.maintenance_end_date || null,
        exchange_rates: data?.exchange_rates || null
      };
    } catch {
      return { maintenance_mode: false, maintenance_end_date: null, exchange_rates: null };
    }
  },
  ['global-settings-public'],
  {
    revalidate: 86400, // 24h; invalidated immediately via revalidateTag('global_settings') on admin edits
    tags: ['global_settings']
  }
);

export async function getGlobalSettings() {
  return getCachedGlobalSettings();
}

export async function getMaintenanceMode() {
  const settings = await getGlobalSettings();
  return settings.maintenance_mode;
}

export async function getMaintenanceEndDate() {
  const settings = await getGlobalSettings();
  return settings.maintenance_end_date;
}

export async function toggleMaintenanceMode(isActive: boolean) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('global_settings')
    .upsert({ id: 1, maintenance_mode: isActive });

  if (error) {
    console.error('Error toggling maintenance mode:', error);
    throw new Error(error.message);
  }

  // Invalidate cache immediately so layout catches the new setting
  revalidateTag('global_settings', 'max');
  revalidatePath('/', 'layout');

  return { success: true };
}

export async function setMaintenanceEndDate(endDate: string | null) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('global_settings')
    .upsert({ id: 1, maintenance_end_date: endDate ? endDate : null });

  if (error) {
    console.error('Error setting maintenance end date:', error);
    throw new Error(error.message);
  }

  revalidateTag('global_settings', 'max');
  revalidatePath('/', 'layout');
  return { success: true };
}

export async function setMaintenancePassword(password: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('global_settings')
    .upsert({ id: 1, maintenance_password: password });

  if (error) {
    console.error('Error setting maintenance password:', error);
    throw new Error(error.message);
  }

  revalidateTag('global_settings', 'max');
  return { success: true };
}

export async function verifyMaintenancePassword(password: string) {
  const headersList = await headers();
  const ip = getClientIpFromHeaders(headersList);
  const { allowed } = await checkRateLimit(rateLimiters.affiliateLogin, ip, 'affiliateLogin');
  if (!allowed) {
    return { success: false, error: 'Too many attempts. Please wait a minute.' };
  }

  if (!password || typeof password !== 'string') {
    return { success: false, error: 'Incorrect password' };
  }

  const { data, error } = await supabaseAdmin
    .from('global_settings')
    .select('maintenance_password')
    .eq('id', 1)
    .single();

  if (error || !data || !data.maintenance_password) {
    return { success: false, error: 'Incorrect password' };
  }

  if (timingSafeEqualStrings(data.maintenance_password, password)) {
    const cookieStore = await cookies();
    cookieStore.set('maintenance_bypass', signScopedToken('maintenance', 'bypass'), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    });

    return { success: true };
  }

  return { success: false, error: 'Incorrect password' };
}

export async function getExchangeRates() {
  const settings = await getGlobalSettings();
  return settings.exchange_rates;
}

export async function setExchangeRates(rates: Record<string, number>) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('global_settings')
    .upsert({ id: 1, exchange_rates: rates });

  if (error) {
    console.error('Error setting exchange rates:', error);
    throw new Error(error.message);
  }

  revalidateTag('global_settings', 'max');
  return { success: true };
}

export async function getOrderPrefixSetting(): Promise<string> {
  const { data } = await supabaseAdmin
    .from('store_settings')
    .select('value')
    .eq('key', 'order_prefix')
    .maybeSingle();
  return (data?.value as string) || 'WEVINO';
}

export async function setOrderPrefixSetting(prefix: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const clean = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (!clean) throw new Error('Invalid prefix');

  const { error } = await supabaseAdmin
    .from('store_settings')
    .upsert({ key: 'order_prefix', value: clean });

  if (error) throw new Error(error.message);
  revalidateTag('store_settings', 'max');
  return { success: true };
}

export interface PopupSettingsConfig {
  enabled: boolean;
  coupon_code: string;
  pdf_url: string;
  pdf_name?: string;
  delay_seconds?: number;
}

const getCachedPopupSettings = unstable_cache(
  async (): Promise<PopupSettingsConfig> => {
    if (!isSupabaseAdminConfigured) {
      return {
        enabled: false,
        coupon_code: '',
        pdf_url: '/api/wine-list',
        pdf_name: 'WeVino-Carte-des-Vins.pdf',
        delay_seconds: 15
      };
    }
    try {
      const { data, error } = await supabaseAdmin
        .from('store_settings')
        .select('value')
        .eq('key', 'popup_config')
        .maybeSingle();

      if (error || !data?.value) {
        return {
          enabled: false,
          coupon_code: '',
          pdf_url: '/api/wine-list',
          pdf_name: 'WeVino-Carte-des-Vins.pdf',
          delay_seconds: 15
        };
      }

      return {
        enabled: data.value.enabled === true,
        coupon_code: data.value.coupon_code || '',
        pdf_url: data.value.pdf_url || '/api/wine-list',
        pdf_name: data.value.pdf_name || 'WeVino-Carte-des-Vins.pdf',
        delay_seconds: data.value.delay_seconds || 15
      };
    } catch {
      return {
        enabled: false,
        coupon_code: '',
        pdf_url: '/api/wine-list',
        pdf_name: 'WeVino-Carte-des-Vins.pdf',
        delay_seconds: 15
      };
    }
  },
  ['popup-settings-v2'],
  {
    revalidate: 86400,
    tags: ['store_settings', 'popup_config']
  }
);

export async function getPopupSettings(): Promise<PopupSettingsConfig> {
  return getCachedPopupSettings();
}

export async function updatePopupSettings(config: PopupSettingsConfig) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { data: prev } = await supabaseAdmin
    .from('store_settings')
    .select('value')
    .eq('key', 'popup_config')
    .maybeSingle();
  const prevPdfUrl = prev?.value?.pdf_url;

  const { error } = await supabaseAdmin
    .from('store_settings')
    .upsert({
      key: 'popup_config',
      value: config,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error saving popup settings:', error);
    throw new Error(error.message);
  }

  if (prevPdfUrl && prevPdfUrl !== config.pdf_url && !prevPdfUrl.startsWith('/api/')) {
    await safeDeleteMediaUrls([prevPdfUrl]);
  }

  revalidateTag('popup_config', 'max');
  revalidateTag('store_settings', 'max');
  revalidatePath('/fr', 'page');
  revalidatePath('/nl', 'page');
  revalidatePath('/en', 'page');
  revalidatePath('/de', 'page');
  return { success: true };
}

export async function uploadGuidePdfFile(formData: FormData) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const file = formData.get('file') as File;
  if (!file) throw new Error('No file selected.');
  if (file.size <= 0 || file.size > 20 * 1024 * 1024) {
    throw new Error('PDF file exceeds 20 MB limit.');
  }
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.subarray(0, 5).toString('ascii') !== '%PDF-') {
    throw new Error('Invalid PDF file.');
  }

  const fileName = `guide-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const filePath = `guides/${fileName}`;

  if (isR2Configured) {
    const { publicUrl } = await uploadBufferToR2(filePath, buf, 'application/pdf');
    return { success: true, url: publicUrl, fileName: file.name };
  }

  try {
    const { error: errUpload } = await supabaseAdmin.storage
      .from('marketing')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (errUpload) {
      // Fallback to media bucket
      const { error: errMedia } = await supabaseAdmin.storage
        .from('media')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });
      if (errMedia) throw new Error(errUpload.message || errMedia.message);
      const { data } = supabaseAdmin.storage.from('media').getPublicUrl(filePath);
      return { success: true, url: data.publicUrl, fileName: file.name };
    }

    const { data } = supabaseAdmin.storage.from('marketing').getPublicUrl(filePath);
    return { success: true, url: data.publicUrl, fileName: file.name };
  } catch (err: any) {
    console.error('Upload PDF error:', err);
    throw new Error(err.message || 'Error uploading PDF file.');
  }
}

export interface CheckoutControlsConfig {
  enable_home_delivery: boolean;
  enable_locker: boolean;
  enable_cod: boolean;
  enable_card: boolean;
  enable_ro_sameday?: boolean;
  enable_ro_sameday_locker?: boolean;
  enable_ro_fan?: boolean;
  enable_ro_fanbox?: boolean;
  enable_ro_cargus?: boolean;
  disabled_intl_countries?: string[];
}

const DEFAULT_CHECKOUT_CONTROLS: CheckoutControlsConfig = {
  enable_home_delivery: true,
  enable_locker: true,
  enable_cod: true,
  enable_card: false,
  enable_ro_sameday: true,
  enable_ro_sameday_locker: true,
  enable_ro_fan: true,
  enable_ro_fanbox: true,
  enable_ro_cargus: true,
  disabled_intl_countries: [],
};

const getCachedCheckoutControls = unstable_cache(
  async (): Promise<CheckoutControlsConfig> => {
    if (!isSupabaseAdminConfigured) return DEFAULT_CHECKOUT_CONTROLS;
    try {
      const { data, error } = await supabaseAdmin
        .from('store_settings')
        .select('value')
        .eq('key', 'checkout_controls')
        .maybeSingle();

      if (error || !data?.value) return DEFAULT_CHECKOUT_CONTROLS;

      return {
        enable_home_delivery: data.value.enable_home_delivery !== false,
        enable_locker: data.value.enable_locker !== false,
        enable_cod: data.value.enable_cod !== false,
        enable_card: Boolean(data.value.enable_card),
        enable_ro_sameday: data.value.enable_ro_sameday !== false,
        enable_ro_sameday_locker: data.value.enable_ro_sameday_locker !== false,
        enable_ro_fan: data.value.enable_ro_fan !== false,
        enable_ro_fanbox: data.value.enable_ro_fanbox !== false,
        enable_ro_cargus: data.value.enable_ro_cargus !== false,
        disabled_intl_countries: Array.isArray(data.value.disabled_intl_countries) ? data.value.disabled_intl_countries : [],
      };
    } catch (err) {
      console.error('Error fetching checkout controls:', err);
      return DEFAULT_CHECKOUT_CONTROLS;
    }
  },
  ['checkout-controls-v1'],
  { revalidate: 86400, tags: ['store_settings'] }
);

export async function getCheckoutControls(): Promise<CheckoutControlsConfig> {
  return getCachedCheckoutControls();
}

export async function updateCheckoutControls(config: CheckoutControlsConfig) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { error } = await supabaseAdmin
    .from('store_settings')
    .upsert({
      key: 'checkout_controls',
      value: config,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error saving checkout controls:', error);
    throw new Error(error.message);
  }

  revalidateTag('store_settings', 'max');
  revalidatePath('/fr/checkout', 'page');
  revalidatePath('/nl/checkout', 'page');
  revalidatePath('/en/checkout', 'page');
  revalidatePath('/de/checkout', 'page');
  revalidatePath('/checkout', 'page');
  return { success: true };
}

export async function runAdminMediaAudit(options?: {
  dryRun?: boolean;
  minAgeHours?: number;
}): Promise<OrphanAuditResult> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');
  return auditAndCleanR2Orphans(options);
}


