"use client";

import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import type { MenuItem } from "@/types";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { EMPTY_FAVOURITE_IDS, useFavouritesStore } from "@/stores/favourites-store";
import { DishCard } from "@/components/menu/DishCard";
import { BlobButton, BlobLink } from "@/components/ui/BlobButton";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/animations/MotionPrimitives";
import { buildMenuHref } from "@/lib/menu-utils";

interface FavouritesViewProps {
  menuItems: MenuItem[];
}

export function FavouritesView({ menuItems }: FavouritesViewProps) {
  const { restaurant, tableContext } = useRestaurantContext();

  const favIds = useFavouritesStore(
    (s) => s.favouriteIdsByRestaurant[restaurant.id] ?? EMPTY_FAVOURITE_IDS
  );
  const favHydrated = useFavouritesStore((s) => s.hasHydrated);
  const clearFavourites = useFavouritesStore((s) => s.clearFavourites);

  const savedDishes = menuItems.filter((item) => favIds.includes(item.id));
  const base = `/menu/${restaurant.slug}`;
  const browseHref = buildMenuHref(`${base}/browse`, tableContext.tableNumber);

  if (!favHydrated) {
    return (
      <div className="px-4 md:px-6 pt-6 space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-xl bg-[var(--qruchi-surface-secondary)]" />
        <div className="h-28 w-full animate-pulse rounded-[20px] bg-[var(--qruchi-surface-secondary)]" />
      </div>
    );
  }

  return (
    <FadeUp className="px-4 md:px-6 pt-4 pb-8">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <Link
            href={buildMenuHref(base, tableContext.tableNumber)}
            aria-label="Back to restaurant homepage"
            className="md:hidden inline-flex h-11 w-11 -ml-2 items-center justify-center rounded-full text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-[26px] sm:text-[28px] font-bold leading-none text-[var(--qruchi-price)]">
              Favourites
            </h1>
            <div
              aria-hidden="true"
              className="mt-1.5 h-[3px] w-8 rounded-full bg-[#FF9500]"
            />
          </div>
        </div>

        {savedDishes.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--qruchi-text-secondary)]">
              {savedDishes.length} saved
            </span>
            <BlobButton
              variant="secondary"
              onClick={() => clearFavourites(restaurant.id)}
              className="inline-flex min-h-[36px] rounded-full px-3 text-xs font-semibold"
            >
              Clear All
            </BlobButton>
          </div>
        )}
      </div>

      {savedDishes.length > 0 ? (
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {savedDishes.map((dish) => (
            <StaggerItem key={dish.id}>
              <DishCard dish={dish} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      ) : (
        <div className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-8 sm:p-12 text-center shadow-[var(--qruchi-shadow)]">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--qruchi-surface-accent)] text-[#FF9500]">
            <Heart className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-[var(--qruchi-text-primary)]">
            No saved dishes yet
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--qruchi-text-secondary)]">
            Tap the heart icon on any dish at {restaurant.name} to keep your favourites handy for your table.
          </p>
          <BlobLink
            href={browseHref}
            className="mt-6 inline-flex min-h-[48px] rounded-[14px] px-6 text-sm font-bold"
          >
            Explore Menu
          </BlobLink>
        </div>
      )}
    </FadeUp>
  );
}
