"use client";

import { create } from "zustand";
import type { FilterState } from "@/types";
import { DEFAULT_FILTER_STATE } from "@/lib/menu-utils";

interface MenuUiStoreState {
  searchByRestaurant: Record<string, string>;
  filtersByRestaurant: Record<string, FilterState>;
  setSearchQuery: (restaurantId: string, query: string) => void;
  setFilters: (restaurantId: string, filters: FilterState) => void;
  patchFilters: (restaurantId: string, patch: Partial<FilterState>) => void;
  resetFilters: (restaurantId: string) => void;
}

export const useMenuUiStore = create<MenuUiStoreState>()((set, get) => ({
  searchByRestaurant: {},
  filtersByRestaurant: {},

  setSearchQuery: (restaurantId, query) =>
    set((state) => ({
      searchByRestaurant: {
        ...state.searchByRestaurant,
        [restaurantId]: query,
      },
    })),

  setFilters: (restaurantId, filters) =>
    set((state) => ({
      filtersByRestaurant: {
        ...state.filtersByRestaurant,
        [restaurantId]: filters,
      },
    })),

  patchFilters: (restaurantId, patch) => {
    const current =
      get().filtersByRestaurant[restaurantId] ?? DEFAULT_FILTER_STATE;
    set((state) => ({
      filtersByRestaurant: {
        ...state.filtersByRestaurant,
        [restaurantId]: { ...current, ...patch },
      },
    }));
  },

  resetFilters: (restaurantId) =>
    set((state) => ({
      filtersByRestaurant: {
        ...state.filtersByRestaurant,
        [restaurantId]: DEFAULT_FILTER_STATE,
      },
    })),
}));
