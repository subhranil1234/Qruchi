import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { restaurantService } from "@/services/restaurant-service";
import { InvalidRestaurantView } from "@/components/restaurant/InvalidRestaurantView";
import { RestaurantShellClient } from "@/components/layout/RestaurantShellClient";
import MenuLoadingSkeleton from "./loading";

interface RestaurantLayoutProps {
  children: ReactNode;
  params: Promise<{ restaurantSlug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ restaurantSlug: string }>;
}): Promise<Metadata> {
  const { restaurantSlug } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);
  if (!restaurant) {
    return { title: "Restaurant Not Found — QRUCHI" };
  }
  return {
    title: `${restaurant.name} — QRUCHI Digital Menu`,
    description: `${restaurant.tagline}. ${restaurant.description}`,
  };
}

export default async function RestaurantLayout({
  children,
  params,
}: RestaurantLayoutProps) {
  const { restaurantSlug } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);

  if (!restaurant) {
    return <InvalidRestaurantView slug={restaurantSlug} />;
  }

  return (
    <Suspense fallback={<MenuLoadingSkeleton />}>
      <RestaurantShellClient restaurant={restaurant}>
        {children}
      </RestaurantShellClient>
    </Suspense>
  );
}
