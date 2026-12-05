import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { restaurantService } from "@/services/restaurant-service";
import { menuService } from "@/services/menu-service";
import { DishDetailsView } from "@/components/dish/DishDetailsView";

export default async function DishDetailsPage({
  params,
}: {
  params: Promise<{ restaurantSlug: string; dishId: string }>;
}) {
  const { restaurantSlug, dishId } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);

  if (!restaurant) {
    return null;
  }

  const dish = menuService.getMenuItemById(restaurant.id, dishId);

  if (!dish) {
    return (
      <div className="px-4 md:px-6 py-12 max-w-md mx-auto text-center">
        <div className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-8 shadow-[var(--qruchi-shadow)]">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--qruchi-surface-accent)] text-[#D97706]">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[var(--qruchi-text-primary)]">
            Dish Not Found
          </h1>
          <p className="mt-2 text-sm text-[var(--qruchi-text-secondary)]">
            This menu item could not be found at {restaurant.name}.
          </p>
          <Link
            href={`/menu/${restaurant.slug}/browse`}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-[14px] bg-[var(--qruchi-primary)] px-5 text-sm font-bold text-white"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return <DishDetailsView dish={dish} />;
}
