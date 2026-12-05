"use client";

import { useEffect, useRef } from "react";
import {
  DEFAULT_STORE_SHIPPING_CONFIG,
  useWeVinoStore,
  type StoreShippingConfig,
  type WeVinoLang,
} from "@/store/useWeVinoStore";
import type { ShippingPlatformConfig } from "@/app/actions/shipping";

const VALID_LOCALES = new Set<WeVinoLang>(["fr", "nl", "en", "de"]);

export function mapPlatformShippingConfig(
  cfg?: ShippingPlatformConfig | null
): StoreShippingConfig {
  if (!cfg) return DEFAULT_STORE_SHIPPING_CONFIG;
  return {
    freeShippingEnabled:
      typeof cfg.free_shipping_enabled === "boolean" ? cfg.free_shipping_enabled : true,
    freeShippingThresholdEur:
      Number.isFinite(cfg.free_shipping_threshold_eur) && cfg.free_shipping_threshold_eur >= 0
        ? cfg.free_shipping_threshold_eur
        : DEFAULT_STORE_SHIPPING_CONFIG.freeShippingThresholdEur,
    shippingRatesEur: {
      BE: cfg.shipping_rates_eur?.BE ?? 12,
      NL: cfg.shipping_rates_eur?.NL ?? 18,
      LU: cfg.shipping_rates_eur?.LU ?? 18,
      DE: cfg.shipping_rates_eur?.DE ?? 18,
      FR: cfg.shipping_rates_eur?.FR ?? 25,
    },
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
}: {
  locale: string;
  shippingConfig?: ShippingPlatformConfig;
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
    let active = true;
    fetch("/api/shipping-config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ShippingPlatformConfig | null) => {
        if (active && data) {
          useWeVinoStore.getState().setShippingConfig(mapPlatformShippingConfig(data));
        }
      })
      .catch(() => {
        // Keep SSR-hydrated config if live refresh fails
      });
    return () => {
      active = false;
    };
  }, []);

  return null;
}
