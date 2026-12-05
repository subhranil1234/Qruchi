"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ServiceMode, ThemeMode } from "@/types";

interface PreferencesStoreState {
  theme: ThemeMode;
  serviceModeByRestaurant: Record<string, ServiceMode>;
  selectedTableByRestaurant: Record<string, string>;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setServiceMode: (restaurantId: string, mode: ServiceMode) => void;
  setSelectedTable: (restaurantId: string, tableNumber: string) => void;
}

export const usePreferencesStore = create<PreferencesStoreState>()(
  persist(
    (set, get) => ({
      theme: "light",
      serviceModeByRestaurant: {},
      selectedTableByRestaurant: {},
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set({ theme: get().theme === "light" ? "dark" : "light" }),

      setServiceMode: (restaurantId, mode) =>
        set((state) => ({
          serviceModeByRestaurant: {
            ...state.serviceModeByRestaurant,
            [restaurantId]: mode,
          },
        })),

      setSelectedTable: (restaurantId, tableNumber) =>
        set((state) => ({
          selectedTableByRestaurant: {
            ...state.selectedTableByRestaurant,
            [restaurantId]: tableNumber,
          },
        })),
    }),
    {
      name: "qruchi-preferences-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
