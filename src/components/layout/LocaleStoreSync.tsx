"use client";

import { useEffect, useRef } from "react";
import {
  DEFAULT_STORE_SHIPPING_CONFIG,
  useWeVinoStore,
  type StoreShippingConfig,
  type WeVinoLang,
} from "@/store/useWeVinoStore";
import type { ShippingPlatformConfig } from "@/app/actions/shipping";
import type { PublicBusinessConfig } from "@/lib/wevino-config-types";
import {
  COUNTRY_OPTIONS,
  DEFAULT_DPD_RATES_EUR,
  type CountryCode,
} from "@/utils/shipping";

const VALID_LOCALES = new Set<WeVinoLang>(["fr", "nl", "en", "de"]);

export function mapPlatformShippingConfig(
  cfg?: ShippingPlatformConfig | null
): StoreShippingConfig {
  if (!cfg) return DEFAULT_STORE_SHIPPING_CONFIG;
  const shippingRatesEur = {} as Record<CountryCode, number>;
  for (const { code } of COUNTRY_OPTIONS) {
    const val = cfg.shipping_rates_eur?.[code];
    shippingRatesEur[code] =
      typeof val === "number" && Number.isFinite(val) && val >= 0
        ? val
        : DEFAULT_DPD_RATES_EUR[code];
  }
  return {
    freeShippingEnabled:
      typeof cfg.free_shipping_enabled === "boolean" ? cfg.free_shipping_enabled : true,
    freeShippingThresholdEur:
      Number.isFinite(cfg.free_shipping_threshold_eur) && cfg.free_shipping_threshold_eur >= 0
        ? cfg.free_shipping_threshold_eur
        : DEFAULT_STORE_SHIPPING_CONFIG.freeShippingThresholdEur,
    shippingRatesEur,
    announcementShowFreeShipping:
      typeof cfg.announcement_show_free_shipping === "boolean"
        ? cfg.announcement_show_free_shipping
        : true,
    announcementCustomText: {
      fr: cfg.announcement_custom_text?.fr ?? "",
      nl: cfg.announcement_custom_text?.nl ?? "",
      en: cfg.announcement_custom_text?.en ?? "",
      de: cfg.announcement_custom_text?.de ?? "",
    },
  };
}

/**
 * Synchronizes URL locale and live admin shipping/announcement config into Zustand.
 */
export function LocaleStoreSync({
  locale,
  shippingConfig,
  businessConfig,
}: {
  locale: string;
  shippingConfig?: ShippingPlatformConfig;
  businessConfig?: PublicBusinessConfig;
}) {
  const lastSyncedLocale = useRef<string>("");

  useEffect(() => {
    if (
      VALID_LOCALES.has(locale as WeVinoLang) &&
      lastSyncedLocale.current !== locale
    ) {
      lastSyncedLocale.current = locale;
      useWeVinoStore.getState().setLang(locale as WeVinoLang);
    }
  }, [locale]);

  useEffect(() => {
    if (shippingConfig) {
      useWeVinoStore.getState().setShippingConfig(mapPlatformShippingConfig(shippingConfig));
    }
  }, [shippingConfig]);

  useEffect(() => {
    if (businessConfig) {
      useWeVinoStore.getState().setBusinessConfig(businessConfig);
    }
  }, [businessConfig]);

  return null;
}
