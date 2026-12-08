'use server';

import { getSamedayToken } from '@/lib/sameday-api';
import { getPacketStatus } from '@/lib/packeta-api';
import { createClient } from '@/utils/supabase/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from '@/app/actions/admin-auth';

export async function checkSamedayConnection() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    return { success: false, message: 'Unauthorized' };
  }

  const hasDirect = Boolean(process.env.SAMEDAY_USERNAME && process.env.SAMEDAY_PASSWORD);
  if (hasDirect) {
    try {
      const token = await getSamedayToken();
      if (token) {
        return { success: true, message: 'Connected successfully to Sameday Direct API' };
      }
      return { success: false, message: 'Authentication failed for Sameday API' };
    } catch (error: any) {
      console.error('Sameday check error:', error.message);
      return { success: false, message: error.message || 'Connection error to Sameday API' };
    }
  }

  // When direct Sameday credentials are not configured, Sameday operates via Packeta
  try {
    await getPacketStatus("0");
    return { success: true, message: 'Online via Packeta (Sameday HD #7397 & Sameday Box #7455)' };
  } catch (error: any) {
    const errorMsg = error.message || '';
    if (errorMsg.toLowerCase().includes('password') || errorMsg.toLowerCase().includes('auth')) {
      return { success: false, message: 'Authentication failed for Packeta API' };
    }
    return { success: true, message: 'Online via Packeta (Sameday HD #7397 & Sameday Box #7455)' };
  }
}

export async function checkPacketaConnection() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) {
    return { success: false, message: 'Unauthorized' };
  }

  try {
    // Call with a dummy ID to verify authentication.
    // If the API password is valid, it returns packet not found rather than an auth error.
    await getPacketStatus("0");
    return { success: true, message: 'Connected successfully to Packeta API' };
  } catch (error: any) {
    const errorMsg = error.message || '';
    if (errorMsg.toLowerCase().includes('password') || errorMsg.toLowerCase().includes('auth')) {
      return { success: false, message: 'Authentication failed for Packeta API' };
    }
    // If the error is "Packet not found", authentication succeeded
    return { success: true, message: 'Connected successfully to Packeta API' };
  }
}

import { getSiteSetting, updateSiteSetting } from '@/app/actions/settings';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import {
  COUNTRY_OPTIONS,
  DEFAULT_DPD_RATES_EUR,
  type CountryCode,
} from '@/utils/shipping';

export type WeVinoCountryCode = CountryCode;

export type ShippingRatesEur = Record<CountryCode, number>;

export interface AnnouncementCustomText {
  fr: string;
  nl: string;
  en: string;
  de: string;
}

export interface ShippingPlatformConfig {
  packaging_cost_ron: number;
  free_shipping_ro_ron: number;
  free_shipping_intl_eur: number;
  free_shipping_enabled: boolean;
  free_shipping_threshold_eur: number;
  shipping_rates_eur: ShippingRatesEur;
  announcement_show_free_shipping: boolean;
  announcement_custom_text: AnnouncementCustomText;
}

const DEFAULT_SHIPPING_RATES_EUR: ShippingRatesEur = {
  ...DEFAULT_DPD_RATES_EUR,
};

const DEFAULT_ANNOUNCEMENT_CUSTOM_TEXT: AnnouncementCustomText = {
  fr: "",
  nl: "",
  en: "",
  de: "",
};

const DEFAULT_SHIPPING_CONFIG: ShippingPlatformConfig = {
  packaging_cost_ron: 0,
  free_shipping_ro_ron: 200,
  free_shipping_intl_eur: 250,
  free_shipping_enabled: true,
  free_shipping_threshold_eur: 250,
  shipping_rates_eur: { ...DEFAULT_SHIPPING_RATES_EUR },
  announcement_show_free_shipping: true,
  announcement_custom_text: { ...DEFAULT_ANNOUNCEMENT_CUSTOM_TEXT },
};

function sanitizeNonNegative(val: unknown, fallback: number): number {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

function normalizeShippingRates(rawRates: unknown): ShippingRatesEur {
  const ratesObj =
    rawRates && typeof rawRates === "object" ? (rawRates as Record<string, unknown>) : {};
  const normalized = {} as ShippingRatesEur;
  for (const { code } of COUNTRY_OPTIONS) {
    normalized[code] = sanitizeNonNegative(ratesObj[code], DEFAULT_SHIPPING_RATES_EUR[code]);
  }
  return normalized;
}

function normalizeShippingConfig(raw: any): ShippingPlatformConfig {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_SHIPPING_CONFIG,
      shipping_rates_eur: { ...DEFAULT_SHIPPING_RATES_EUR },
      announcement_custom_text: { ...DEFAULT_ANNOUNCEMENT_CUSTOM_TEXT },
    };
  }

  const thresholdEur = sanitizeNonNegative(
    raw.free_shipping_threshold_eur,
    DEFAULT_SHIPPING_CONFIG.free_shipping_threshold_eur
  );

  const custom = raw.announcement_custom_text || {};

  return {
    packaging_cost_ron: sanitizeNonNegative(raw.packaging_cost_ron, 0),
    free_shipping_ro_ron: sanitizeNonNegative(raw.free_shipping_ro_ron, 200),
    free_shipping_intl_eur: sanitizeNonNegative(raw.free_shipping_intl_eur, thresholdEur),
    free_shipping_enabled:
      typeof raw.free_shipping_enabled === "boolean" ? raw.free_shipping_enabled : true,
    free_shipping_threshold_eur: thresholdEur,
    shipping_rates_eur: normalizeShippingRates(raw.shipping_rates_eur),
    announcement_show_free_shipping:
      typeof raw.announcement_show_free_shipping === "boolean"
        ? raw.announcement_show_free_shipping
        : true,
    announcement_custom_text: {
      fr: typeof custom.fr === "string" ? custom.fr.slice(0, 140) : "",
      nl: typeof custom.nl === "string" ? custom.nl.slice(0, 140) : "",
      en: typeof custom.en === "string" ? custom.en.slice(0, 140) : "",
      de: typeof custom.de === "string" ? custom.de.slice(0, 140) : "",
    },
  };
}

const getCachedShippingConfig = unstable_cache(
  async (): Promise<ShippingPlatformConfig> => {
    try {
      const value = await getSiteSetting('shipping_config');
      return normalizeShippingConfig(value);
    } catch {
      return normalizeShippingConfig(null);
    }
  },
  ['shipping-config-wevino-v1'],
  {
    revalidate: 86400, // 24h; invalidated immediately via revalidateTag('settings' | 'store_settings')
    tags: ['settings', 'store_settings'],
  }
);

export async function getShippingConfig(): Promise<ShippingPlatformConfig> {
  return getCachedShippingConfig();
}

export async function saveShippingConfig(config: Partial<ShippingPlatformConfig>) {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return { success: false, message: 'Unauthorized' };
    }

    const current = await getShippingConfig();
    const merged = normalizeShippingConfig({
      ...current,
      ...config,
      shipping_rates_eur: {
        ...current.shipping_rates_eur,
        ...(config.shipping_rates_eur || {}),
      },
      announcement_custom_text: {
        ...current.announcement_custom_text,
        ...(config.announcement_custom_text || {}),
      },
      free_shipping_intl_eur:
        config.free_shipping_threshold_eur ?? current.free_shipping_threshold_eur,
    });

    const { error } = await supabaseAdmin
      .from('store_settings')
      .upsert(
        {
          key: 'shipping_config',
          value: merged,
        },
        { onConflict: 'key' }
      );

    if (error) throw error;

    revalidateTag('settings', 'max');
    revalidateTag('store_settings', 'max');
    revalidatePath('/', 'layout');
    revalidatePath('/fr', 'layout');
    revalidatePath('/nl', 'layout');
    revalidatePath('/en', 'layout');
    revalidatePath('/de', 'layout');
    revalidatePath('/[locale]', 'layout');
    revalidatePath('/admin/shipping', 'page');
    return { success: true, config: merged };
  } catch (error: any) {
    console.error('saveShippingConfig error:', error);
    return { success: false, message: error.message };
  }
}
