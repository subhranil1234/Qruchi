import { Suspense } from "react";
import { restaurantService } from "@/services/restaurant-service";
import { OrderConfirmationView } from "@/components/cart/OrderConfirmationView";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ restaurantSlug: string }>;
}) {
  const { restaurantSlug } = await params;
  const restaurant = restaurantService.getRestaurantBySlug(restaurantSlug);

  if (!restaurant) {
    return null;
  }

  return (
    <Suspense>
      <OrderConfirmationView />
    </Suspense>
  );
}
