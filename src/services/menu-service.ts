import type { MenuCategory, MenuItem } from "@/types";
import { MOCK_CATEGORIES } from "@/data/mock-categories";
import { MOCK_MENU_ITEMS } from "@/data/mock-menu";

/**
 * Replaceable menu data-service abstraction.
 * Phase 01 resolves menu categories and items from structured mock data.
 */
export const menuService = {
  getCategoriesByRestaurantId(restaurantId: string): MenuCategory[] {
    return MOCK_CATEGORIES.filter(
      (cat) => cat.restaurantId === restaurantId
    ).sort((a, b) => a.sortOrder - b.sortOrder);
  },

  getCategoryBySlug(
    restaurantId: string,
    categorySlug: string
  ): MenuCategory | null {
    const normalized = categorySlug.trim().toLowerCase();
    return (
      MOCK_CATEGORIES.find(
        (cat) =>
          cat.restaurantId === restaurantId &&
          cat.slug.toLowerCase() === normalized
      ) ?? null
    );
  },

  getMenuItemsByRestaurantId(restaurantId: string): MenuItem[] {
    return MOCK_MENU_ITEMS.filter((item) => item.restaurantId === restaurantId);
  },

  getMenuItemById(restaurantId: string, dishId: string): MenuItem | null {
    return (
      MOCK_MENU_ITEMS.find(
        (item) => item.restaurantId === restaurantId && item.id === dishId
      ) ?? null
    );
  },

  getFeaturedItems(restaurantId: string): MenuItem[] {
    return MOCK_MENU_ITEMS.filter(
      (item) => item.restaurantId === restaurantId && item.isFeatured
    );
  },

  getRecommendedItems(
    restaurantId: string,
    excludeDishIds: string[],
    limit = 3
  ): MenuItem[] {
    const excluded = new Set(excludeDishIds);
    return MOCK_MENU_ITEMS.filter(
      (item) =>
        item.restaurantId === restaurantId &&
        item.isAvailable &&
        !excluded.has(item.id) &&
        (item.isBestseller || item.isChefSpecial || item.categoryId === "cat-beverages" || item.categoryId === "cat-desserts")
    ).slice(0, limit);
  },
};
