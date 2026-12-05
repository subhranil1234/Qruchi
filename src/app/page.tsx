import { redirect } from "next/navigation";
import { QRUCHI_BRAND } from "@/config/brand";

export default function RootPage() {
  redirect(`/menu/${QRUCHI_BRAND.defaultRestaurantSlug}`);
}
