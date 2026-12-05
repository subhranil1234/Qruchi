"use client";

import type { ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Restaurant } from "@/types";
import { RestaurantProvider } from "@/providers/restaurant-provider";
import { MenuShell } from "@/components/layout/MenuShell";

export function RestaurantShellClient({
  restaurant,
  children,
}: {
  restaurant: Restaurant;
  children: ReactNode;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const tableNumber = searchParams.get("table");

  const isDishDetailRoute = pathname.includes(`/menu/${restaurant.slug}/dish/`);

  return (
    <RestaurantProvider restaurant={restaurant} tableNumber={tableNumber}>
      <MenuShell hideBottomNav={isDishDetailRoute}>{children}</MenuShell>
    </RestaurantProvider>
  );
}
