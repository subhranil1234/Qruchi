import { restaurantService } from "@/services/restaurant-service";
import { menuService } from "@/services/menu-service";
import { FavouritesView } from "@/components/favourites/FavouritesView";

export default async function FavouritesPage({
  params,
}: {
  params: Promise<{ restaurantSlug: string }>;
}) {
  const { restaurantSlug } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);

  if (!restaurant) {
    return null;
  }

  const menuItems = menuService.getMenuItemsByRestaurantId(restaurant.id);

  return <FavouritesView menuItems={menuItems} />;
}
