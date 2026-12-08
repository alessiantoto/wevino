"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CountryCode, ReceiveMethod } from "@/utils/shipping";
import {
  DEFAULT_PUBLIC_BUSINESS_CONFIG,
  type PublicBusinessConfig,
} from "@/lib/wevino-config-types";

export type WeVinoLang = "fr" | "nl" | "en" | "de";
export type VatMode = "incl" | "excl";

export interface StoreShippingConfig {
  freeShippingEnabled: boolean;
  freeShippingThresholdEur: number;
  shippingRatesEur: Record<CountryCode, number>;
  announcementShowFreeShipping: boolean;
  announcementCustomText: Record<WeVinoLang, string>;
}

export const DEFAULT_STORE_SHIPPING_CONFIG: StoreShippingConfig = {
  freeShippingEnabled: true,
  freeShippingThresholdEur: 250,
  shippingRatesEur: {
    BE: 12,
    NL: 18,
    LU: 18,
    DE: 18,
    FR: 25,
  },
  announcementShowFreeShipping: true,
  announcementCustomText: {
    fr: "",
    nl: "",
    en: "",
    de: "",
  },
};

interface WeVinoState {
  lang: WeVinoLang;
  vatMode: VatMode;
  ageVerified: boolean;
  receiveMethod: ReceiveMethod;
  shippingCountry: CountryCode;
  shippingConfig: StoreShippingConfig;
  businessConfig: PublicBusinessConfig;
  setLang: (lang: WeVinoLang) => void;
  setVatMode: (vatMode: VatMode) => void;
  toggleVatMode: () => void;
  setAgeVerified: (verified: boolean) => void;
  setReceiveMethod: (method: ReceiveMethod) => void;
  setShippingCountry: (country: CountryCode) => void;
  setShippingConfig: (config: StoreShippingConfig) => void;
  setBusinessConfig: (config: PublicBusinessConfig) => void;
}

export const useWeVinoStore = create<WeVinoState>()(
  persist(
    (set, get) => ({
      lang: "fr",
      vatMode: "incl",
      ageVerified: false,
      receiveMethod: "delivery",
      shippingCountry: "BE",
      shippingConfig: DEFAULT_STORE_SHIPPING_CONFIG,
      businessConfig: DEFAULT_PUBLIC_BUSINESS_CONFIG,
      setLang: (lang) => set({ lang }),
      setVatMode: (vatMode) => set({ vatMode }),
      toggleVatMode: () =>
        set({ vatMode: get().vatMode === "incl" ? "excl" : "incl" }),
      setAgeVerified: (ageVerified) => set({ ageVerified }),
      setReceiveMethod: (receiveMethod) => set({ receiveMethod }),
      setShippingCountry: (shippingCountry) => set({ shippingCountry }),
      setShippingConfig: (shippingConfig) => set({ shippingConfig }),
      setBusinessConfig: (businessConfig) => set({ businessConfig }),
    }),
    {
      name: "wevino-preferences-v1",
      partialize: (state) => ({
        lang: state.lang,
        vatMode: state.vatMode,
        ageVerified: state.ageVerified,
        receiveMethod: state.receiveMethod,
        shippingCountry: state.shippingCountry,
      }),
    }
  )
);

export const WEVINO_WHATSAPP_NUMBER = DEFAULT_PUBLIC_BUSINESS_CONFIG.whatsappNumber;
export const WEVINO_EMAIL = DEFAULT_PUBLIC_BUSINESS_CONFIG.contactEmail;
export const WEVINO_ADDRESS = `${DEFAULT_PUBLIC_BUSINESS_CONFIG.city}, België`;

export function buildWhatsAppUrl(message: string, customNumber?: string): string {
  const num =
    (customNumber || useWeVinoStore.getState().businessConfig.whatsappNumber || WEVINO_WHATSAPP_NUMBER)
      .replace(/[^\d]/g, "") || WEVINO_WHATSAPP_NUMBER;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
