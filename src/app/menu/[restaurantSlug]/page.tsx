import { restaurantService } from "@/services/restaurant-service";
import { menuService } from "@/services/menu-service";
import { RestaurantHomeView } from "@/components/restaurant/RestaurantHomeView";

export default async function RestaurantMenuHomePage({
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
  const featuredItems = menuService.getFeaturedItems(restaurant.id);

  return (
    <RestaurantHomeView
      categories={categories}
      menuItems={menuItems}
      featuredItems={featuredItems}
    />
  );
}
