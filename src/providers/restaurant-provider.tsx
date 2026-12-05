"use client";

import { createContext, useContext, useMemo } from "react";
import type { Restaurant, RestaurantTheme, TableContext } from "@/types";
import { resolveRestaurantTheme } from "@/config/theme";

interface RestaurantContextValue {
  restaurant: Restaurant;
  tableContext: TableContext;
  themeTokens: RestaurantTheme;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

export function RestaurantProvider({
  restaurant,
  tableNumber,
  children,
}: {
  restaurant: Restaurant;
  tableNumber: string | null;
  children: React.ReactNode;
}) {
  const value = useMemo<RestaurantContextValue>(() => {
    const cleanedTable = tableNumber?.trim() ? tableNumber.trim() : null;
    return {
      restaurant,
      tableContext: {
        tableNumber: cleanedTable,
        isDetectedFromQr: cleanedTable !== null,
        restaurantSlug: restaurant.slug,
      },
      themeTokens: resolveRestaurantTheme(restaurant.theme),
    };
  }, [restaurant, tableNumber]);

  // Multi-tenant override support: when a restaurant specifies custom light-mode palette overrides,
  // expose them as scoped CSS custom properties without altering default QRUCHI tokens.
  const customStyle = useMemo(() => {
    if (!restaurant.theme) return undefined;
    const style: Record<string, string> = {};
    if (restaurant.theme.primary) style["--qruchi-primary"] = restaurant.theme.primary;
    if (restaurant.theme.primaryDark)
      style["--qruchi-primary-dark"] = restaurant.theme.primaryDark;
    if (restaurant.theme.accent) style["--qruchi-accent"] = restaurant.theme.accent;
    return style as React.CSSProperties;
  }, [restaurant.theme]);

  return (
    <RestaurantContext.Provider value={value}>
      <div style={customStyle} className="min-h-screen flex flex-col">
        {children}
      </div>
    </RestaurantContext.Provider>
  );
}

export function useRestaurantContext(): RestaurantContextValue {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error(
      "useRestaurantContext must be used inside a RestaurantProvider"
    );
  }
  return ctx;
}
