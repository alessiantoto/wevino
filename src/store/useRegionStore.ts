"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Currency = "EUR";
export type Locale = "fr" | "nl" | "en" | "de";

interface RegionState {
  currency: Currency;
  hasDetectedIP: boolean;
  setCurrency: (currency: Currency) => void;
  setHasDetectedIP: (val: boolean) => void;
  initializeFromIP: () => Promise<{ currency: Currency }>;
  detectInitialRegion: (locale: string) => void;
}

export const useRegionStore = create<RegionState>()(
  persist(
    (set) => ({
      currency: "EUR",
      hasDetectedIP: true,
      setCurrency: () => set({ currency: "EUR" }),
      setHasDetectedIP: (hasDetectedIP) => set({ hasDetectedIP }),
      initializeFromIP: async () => {
        set({ currency: "EUR", hasDetectedIP: true });
        return { currency: "EUR" };
      },
      detectInitialRegion: () => {
        set({ currency: "EUR", hasDetectedIP: true });
      },
    }),
    {
      name: "wevino-region-storage",
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.currency = "EUR";
          state.hasDetectedIP = true;
        }
      },
      partialize: () => ({
        currency: "EUR" as Currency,
        hasDetectedIP: true,
      }),
    }
  )
);
