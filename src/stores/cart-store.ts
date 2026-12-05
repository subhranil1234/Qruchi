"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  CartItem,
  DietaryType,
  MockOrder,
  SelectedCustomisation,
  ServiceMode,
} from "@/types";
import { calculateTaxMinor } from "@/lib/currency";
import { computeCartItemKey } from "@/lib/menu-utils";

export const EMPTY_CART_ITEMS: CartItem[] = [];

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface DailyTokenCounter {
  dateKey: string;
  lastToken: number;
}

interface AddToCartInput {
  restaurantId: string;
  dishId: string;
  dishName: string;
  dishImageUrl: string;
  basePriceMinor: number;
  quantity: number;
  selectedCustomisations: SelectedCustomisation[];
  specialInstructions?: string;
  dietaryType: DietaryType;
}

interface PlaceMockOrderInput {
  restaurantId: string;
  restaurantName: string;
  restaurantTagline?: string;
  tableNumber: string | null;
  serviceMode: ServiceMode;
  taxRateBasisPoints: number;
  taxLabel: string;
}

interface CartStoreState {
  itemsByRestaurant: Record<string, CartItem[]>;
  lastOrderByRestaurant: Record<string, MockOrder | null>;
  dailyTokenByRestaurant: Record<string, DailyTokenCounter>;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (input: AddToCartInput) => CartItem;
  updateQuantity: (restaurantId: string, cartItemId: string, delta: number) => void;
  setQuantity: (restaurantId: string, cartItemId: string, quantity: number) => void;
  removeItem: (restaurantId: string, cartItemId: string) => void;
  clearCart: (restaurantId: string) => void;
  placeMockOrder: (input: PlaceMockOrderInput) => MockOrder | null;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      itemsByRestaurant: {},
      lastOrderByRestaurant: {},
      dailyTokenByRestaurant: {},
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (input) => {
        const instructions = (input.specialInstructions ?? "").trim();
        const customDelta = input.selectedCustomisations.reduce(
          (sum, c) => sum + c.priceDeltaMinor,
          0
        );
        const unitTotalMinor = input.basePriceMinor + customDelta;
        const cartItemId = computeCartItemKey(
          input.restaurantId,
          input.dishId,
          input.selectedCustomisations,
          instructions
        );

        const currentItems = get().itemsByRestaurant[input.restaurantId] ?? [];
        const existingIndex = currentItems.findIndex(
          (item) => item.cartItemId === cartItemId
        );

        let updatedItem: CartItem;
        let nextItems: CartItem[];

        if (existingIndex >= 0) {
          const existing = currentItems[existingIndex];
          updatedItem = {
            ...existing,
            quantity: existing.quantity + Math.max(1, input.quantity),
          };
          nextItems = currentItems.map((item, idx) =>
            idx === existingIndex ? updatedItem : item
          );
        } else {
          updatedItem = {
            cartItemId,
            restaurantId: input.restaurantId,
            dishId: input.dishId,
            dishName: input.dishName,
            dishImageUrl: input.dishImageUrl,
            basePriceMinor: input.basePriceMinor,
            unitTotalMinor,
            quantity: Math.max(1, input.quantity),
            selectedCustomisations: input.selectedCustomisations,
            specialInstructions: instructions,
            dietaryType: input.dietaryType,
          };
          nextItems = [...currentItems, updatedItem];
        }

        set((state) => ({
          itemsByRestaurant: {
            ...state.itemsByRestaurant,
            [input.restaurantId]: nextItems,
          },
        }));

        return updatedItem;
      },

      updateQuantity: (restaurantId, cartItemId, delta) => {
        const current = get().itemsByRestaurant[restaurantId] ?? [];
        const next = current
          .map((item) =>
            item.cartItemId === cartItemId
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0);

        set((state) => ({
          itemsByRestaurant: {
            ...state.itemsByRestaurant,
            [restaurantId]: next,
          },
        }));
      },

      setQuantity: (restaurantId, cartItemId, quantity) => {
        const current = get().itemsByRestaurant[restaurantId] ?? [];
        const next =
          quantity <= 0
            ? current.filter((item) => item.cartItemId !== cartItemId)
            : current.map((item) =>
                item.cartItemId === cartItemId ? { ...item, quantity } : item
              );

        set((state) => ({
          itemsByRestaurant: {
            ...state.itemsByRestaurant,
            [restaurantId]: next,
          },
        }));
      },

      removeItem: (restaurantId, cartItemId) => {
        const current = get().itemsByRestaurant[restaurantId] ?? [];
        set((state) => ({
          itemsByRestaurant: {
            ...state.itemsByRestaurant,
            [restaurantId]: current.filter(
              (item) => item.cartItemId !== cartItemId
            ),
          },
        }));
      },

      clearCart: (restaurantId) => {
        set((state) => ({
          itemsByRestaurant: {
            ...state.itemsByRestaurant,
            [restaurantId]: [],
          },
        }));
      },

      placeMockOrder: (input) => {
        const items = get().itemsByRestaurant[input.restaurantId] ?? [];
        if (items.length === 0) return null;

        const subtotalMinor = items.reduce(
          (sum, item) => sum + item.unitTotalMinor * item.quantity,
          0
        );
        const taxMinor = calculateTaxMinor(
          subtotalMinor,
          input.taxRateBasisPoints
        );
        const totalMinor = subtotalMinor + taxMinor;

        const now = new Date();
        const todayKey = getLocalDateKey(now);
        const prevCounter = get().dailyTokenByRestaurant[input.restaurantId];

        // Refresh daily: reset back to 1 when the local calendar date changes
        const nextTokenNumber =
          prevCounter && prevCounter.dateKey === todayKey
            ? prevCounter.lastToken + 1
            : 1;

        const orderReference = `TOKEN-${nextTokenNumber}`;

        const order: MockOrder = {
          tokenNumber: nextTokenNumber,
          tokenDate: todayKey,
          orderReference,
          restaurantId: input.restaurantId,
          restaurantName: input.restaurantName,
          restaurantTagline: input.restaurantTagline,
          tableNumber: input.tableNumber,
          serviceMode: input.serviceMode,
          items,
          subtotalMinor,
          taxMinor,
          totalMinor,
          taxLabel: input.taxLabel,
          placedAtIso: now.toISOString(),
          isDemoOnly: true,
        };

        set((state) => ({
          itemsByRestaurant: {
            ...state.itemsByRestaurant,
            [input.restaurantId]: [],
          },
          dailyTokenByRestaurant: {
            ...state.dailyTokenByRestaurant,
            [input.restaurantId]: {
              dateKey: todayKey,
              lastToken: nextTokenNumber,
            },
          },
          lastOrderByRestaurant: {
            ...state.lastOrderByRestaurant,
            [input.restaurantId]: order,
          },
        }));

        return order;
      },
    }),
    {
      name: "qruchi-cart-v1",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
