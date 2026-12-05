import { Suspense } from "react";
import { restaurantService } from "@/services/restaurant-service";
import { menuService } from "@/services/menu-service";
import { MenuBrowseView } from "@/components/menu/MenuBrowseView";

export default async function MenuBrowsePage({
  params,
}: {
  params: Promise<{ restaurantSlug: string }>;
}) {
  const { restaurantSlug } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);

  if (!restaurant) {
    return null;
  }

  const categories = menuService.getCategoriesByRestaurantId(restaurant.id);
  const menuItems = menuService.getMenuItemsByRestaurantId(restaurant.id);

  return (
    <Suspense>
      <MenuBrowseView categories={categories} menuItems={menuItems} />
    </Suspense>
  );
}
