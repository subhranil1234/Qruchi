import { restaurantService } from "@/services/restaurant-service";
import { menuService } from "@/services/menu-service";
import { CartView } from "@/components/cart/CartView";

export default async function CartPage({
  params,
}: {
  params: Promise<{ restaurantSlug: string }>;
}) {
  const { restaurantSlug } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);

  if (!restaurant) {
    return null;
  }

  const recommended = menuService.getRecommendedItems(restaurant.id, [], 6);

  return <CartView recommendedCandidates={recommended} />;
}
