"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const EMPTY_FAVOURITE_IDS: string[] = [];

interface FavouritesStoreState {
  favouriteIdsByRestaurant: Record<string, string[]>;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  toggleFavourite: (restaurantId: string, dishId: string) => boolean;
  removeFavourite: (restaurantId: string, dishId: string) => void;
  clearFavourites: (restaurantId: string) => void;
}

export const useFavouritesStore = create<FavouritesStoreState>()(
  persist(
    (set, get) => ({
      favouriteIdsByRestaurant: {},
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      toggleFavourite: (restaurantId, dishId) => {
        const current = get().favouriteIdsByRestaurant[restaurantId] ?? [];
        const exists = current.includes(dishId);
        const next = exists
          ? current.filter((id) => id !== dishId)
          : [...current, dishId];

        set((state) => ({
          favouriteIdsByRestaurant: {
            ...state.favouriteIdsByRestaurant,
            [restaurantId]: next,
          },
        }));

        return !exists;
      },

      removeFavourite: (restaurantId, dishId) => {
        const current = get().favouriteIdsByRestaurant[restaurantId] ?? [];
        set((state) => ({
          favouriteIdsByRestaurant: {
            ...state.favouriteIdsByRestaurant,
            [restaurantId]: current.filter((id) => id !== dishId),
          },
        }));
      },

      clearFavourites: (restaurantId) => {
        set((state) => ({
          favouriteIdsByRestaurant: {
            ...state.favouriteIdsByRestaurant,
            [restaurantId]: [],
          },
        }));
      },
    }),
    {
      name: "qruchi-favourites-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
