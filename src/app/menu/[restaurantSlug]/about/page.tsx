import { restaurantService } from "@/services/restaurant-service";
import { AboutView } from "@/components/restaurant/AboutView";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ restaurantSlug: string }>;
}) {
  const { restaurantSlug } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);

  if (!restaurant) {
    return null;
  }

  return <AboutView />;
}
