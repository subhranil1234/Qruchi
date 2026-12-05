import type { Restaurant } from "@/types";
import { MOCK_RESTAURANTS } from "@/data/mock-restaurants";

/**
 * Replaceable restaurant data-service abstraction.
 * Phase 01 uses local mock data; swap the internals with API fetches later
 * without changing any presentation component.
 */
export const restaurantService = {
  getAllRestaurants(): Restaurant[] {
    return MOCK_RESTAURANTS;
  },

  getRestaurantBySlug(slug: string): Restaurant | null {
    const normalized = slug.trim().toLowerCase();
    const resolvedSlug =
      normalized === "mirosh-cafe" ? "abc-cafe" : normalized;
    return (
      MOCK_RESTAURANTS.find((r) => r.slug.toLowerCase() === resolvedSlug) ??
      null
    );
  },

  getRestaurantById(id: string): Restaurant | null {
    return MOCK_RESTAURANTS.find((r) => r.id === id) ?? null;
  },
};
