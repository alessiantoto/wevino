'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import { cookies } from 'next/headers';

const getCachedGlobalSettings = unstable_cache(
  async (): Promise<{ maintenance_mode: boolean; maintenance_end_date: string | null; exchange_rates: Record<string, number> | null }> => {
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
  },
  ['global-settings-public'],
  {
    revalidate: 300, // 5 minutes cache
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
  if (!isAuthorized) throw new Error('Neautorizat');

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
  if (!isAuthorized) throw new Error('Neautorizat');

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
  if (!isAuthorized) throw new Error('Neautorizat');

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
  const { data, error } = await supabaseAdmin
    .from('global_settings')
    .select('maintenance_password')
    .eq('id', 1)
    .single();

  if (error || !data) return { success: false, error: 'Parolă incorectă' };

  if (data.maintenance_password === password) {
    // Set a secure httpOnly cookie to bypass maintenance
    const cookieStore = await cookies();
    cookieStore.set('maintenance_bypass', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });

    // Refresh to apply bypass
    return { success: true };
  }

  return { success: false, error: 'Parolă incorectă' };
}

export async function getExchangeRates() {
  const settings = await getGlobalSettings();
  return settings.exchange_rates;
}

export async function setExchangeRates(rates: Record<string, number>) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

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
  return (data?.value as string) || 'PRIMERA';
}

export async function setOrderPrefixSetting(prefix: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  const clean = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (!clean) throw new Error('Prefix invalid');

  const { error } = await supabaseAdmin
    .from('store_settings')
    .upsert({ key: 'order_prefix', value: clean });

  if (error) throw new Error(error.message);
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
    const { data, error } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'popup_config')
      .maybeSingle();

    if (error || !data?.value) {
      return {
        enabled: true,
        coupon_code: 'PRIMERA5',
        pdf_url: '/guides/ghid-uleiuri-primera.pdf',
        pdf_name: 'Ghidul de Rețete Culinare (PDF)',
        delay_seconds: 7
      };
    }

    return {
      enabled: data.value.enabled !== false,
      coupon_code: data.value.coupon_code || 'PRIMERA5',
      pdf_url: data.value.pdf_url || '/guides/ghid-uleiuri-primera.pdf',
      pdf_name: data.value.pdf_name || 'Ghidul de Rețete Culinare (PDF)',
      delay_seconds: data.value.delay_seconds || 7
    };
  },
  ['popup-settings-v1'],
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
  if (!isAuthorized) throw new Error('Neautorizat');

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

  revalidateTag('popup_config', 'max');
  revalidateTag('store_settings', 'max');
  revalidatePath('/ro', 'page');
  revalidatePath('/en', 'page');
  return { success: true };
}

export async function uploadGuidePdfFile(formData: FormData) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  const file = formData.get('file') as File;
  if (!file) throw new Error('Niciun fișier selectat.');

  const fileName = `ghid-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const filePath = `guides/${fileName}`;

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
    throw new Error(err.message || 'Eroare la încărcarea fișierului PDF.');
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

export async function getCheckoutControls(): Promise<CheckoutControlsConfig> {
  try {
    const { data, error } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'checkout_controls')
      .maybeSingle();

    if (error || !data?.value) {
      return {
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
    }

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
    return {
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
  }
}

export async function updateCheckoutControls(config: CheckoutControlsConfig) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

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
  revalidatePath('/ro/checkout', 'page');
  revalidatePath('/en/checkout', 'page');
  revalidatePath('/checkout', 'page');
  return { success: true };
}


