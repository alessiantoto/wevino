"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CountryCode, ReceiveMethod } from "@/utils/shipping";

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
  setLang: (lang: WeVinoLang) => void;
  setVatMode: (vatMode: VatMode) => void;
  toggleVatMode: () => void;
  setAgeVerified: (verified: boolean) => void;
  setReceiveMethod: (method: ReceiveMethod) => void;
  setShippingCountry: (country: CountryCode) => void;
  setShippingConfig: (config: StoreShippingConfig) => void;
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
      setLang: (lang) => set({ lang }),
      setVatMode: (vatMode) => set({ vatMode }),
      toggleVatMode: () =>
        set({ vatMode: get().vatMode === "incl" ? "excl" : "incl" }),
      setAgeVerified: (ageVerified) => set({ ageVerified }),
      setReceiveMethod: (receiveMethod) => set({ receiveMethod }),
      setShippingCountry: (shippingCountry) => set({ shippingCountry }),
      setShippingConfig: (shippingConfig) => set({ shippingConfig }),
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

export const WEVINO_WHATSAPP_NUMBER = "32475398755";
export const WEVINO_EMAIL = "jdeweghe@wevino.be";
export const WEVINO_ADDRESS = "Vijfhoekstraat 55, 1770 Liedekerke, België";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WEVINO_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
