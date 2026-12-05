"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Heart, Plus, SlidersHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { MenuItem } from "@/types";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { useCartStore } from "@/stores/cart-store";
import { EMPTY_FAVOURITE_IDS, useFavouritesStore } from "@/stores/favourites-store";
import { formatMinorPrice } from "@/lib/currency";
import { buildDefaultCustomisations, buildMenuHref } from "@/lib/menu-utils";
import { DishImage } from "@/components/ui/DishImage";
import { PromoBadge } from "@/components/ui/PromoBadge";
import { DietaryBadge } from "@/components/ui/DietaryBadge";
import { BlobLayers } from "@/components/ui/BlobButton";
import { cn } from "@/lib/cn";

interface DishCardProps {
  dish: MenuItem;
  variant?: "default" | "special";
  priority?: boolean;
}

export function DishCard({
  dish,
  variant = "default",
  priority = false,
}: DishCardProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { restaurant, tableContext } = useRestaurantContext();

  const addItem = useCartStore((s) => s.addItem);
  const favIds = useFavouritesStore(
    (s) => s.favouriteIdsByRestaurant[restaurant.id] ?? EMPTY_FAVOURITE_IDS
  );
  const favHydrated = useFavouritesStore((s) => s.hasHydrated);
  const toggleFavourite = useFavouritesStore((s) => s.toggleFavourite);

  const [justAdded, setJustAdded] = useState(false);

  const isFav = favHydrated && favIds.includes(dish.id);
  const dishHref = buildMenuHref(
    `/menu/${restaurant.slug}/dish/${dish.id}`,
    tableContext.tableNumber
  );

  // Check if any required customisation group has no default value
  const requiresExplicitSelection = dish.customisationGroups.some(
    (group) => group.required && !group.options.some((o) => o.isDefault)
  );

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!dish.isAvailable || !restaurant.isOrderingEnabled) return;

    if (requiresExplicitSelection) {
      router.push(dishHref);
      return;
    }

    const defaults = buildDefaultCustomisations(dish.customisationGroups);
    addItem({
      restaurantId: restaurant.id,
      dishId: dish.id,
      dishName: dish.name,
      dishImageUrl: dish.imageUrl,
      basePriceMinor: dish.priceMinor,
      quantity: 1,
      selectedCustomisations: defaults,
      dietaryType: dish.dietary.type,
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  const handleToggleFav = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavourite(restaurant.id, dish.id);
  };

  const promoBadge = dish.isChefSpecial ? (
    <PromoBadge variant="chef-special" />
  ) : dish.isBestseller ? (
    <PromoBadge variant="bestseller" />
  ) : dish.offer ? (
    <PromoBadge variant="offer" label={dish.offer.badgeText} />
  ) : null;

  return (
    <article
      className={cn(
        "group relative flex gap-3.5 rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-3 sm:p-4 shadow-[var(--qruchi-shadow)] transition-all duration-200",
        "md:hover:-translate-y-0.5 md:hover:shadow-[var(--qruchi-shadow-hover)]",
        !dish.isAvailable && "opacity-75"
      )}
    >
      {/* Left Square Food Image */}
      <Link
        href={dishHref}
        aria-label={`View details for ${dish.name}`}
        className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-[16px] bg-[var(--qruchi-surface-secondary)]"
      >
        <DishImage
          src={dish.imageUrl}
          alt={dish.name}
          priority={priority}
          sizes="(max-width: 640px) 96px, 112px"
          className={cn(
            "transition-transform duration-300 md:group-hover:scale-105",
            !dish.isAvailable && "grayscale-[40%]"
          )}
        />
        {!dish.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45 p-1 text-center">
            <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#18221C]">
              Unavailable
            </span>
          </div>
        )}
      </Link>

      {/* Right Content Column */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          {/* Special badge above title for Today's Specials variant */}
          {variant === "special" && promoBadge && (
            <div className="mb-1 flex items-center justify-between gap-2">
              {promoBadge}
              <motion.button
                type="button"
                onClick={handleToggleFav}
                whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                animate={
                  isFav && !prefersReduced ? { scale: [1, 1.2, 1] } : undefined
                }
                transition={{ duration: 0.18 }}
                aria-label={
                  isFav
                    ? `Remove ${dish.name} from favourites`
                    : `Save ${dish.name} to favourites`
                }
                aria-pressed={isFav}
                className="-mr-1.5 -mt-1.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)]"
              >
                <Heart
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isFav
                      ? "fill-[#FF9500] text-[#FF9500]"
                      : "text-[var(--qruchi-text-secondary)]"
                  )}
                />
              </motion.button>
            </div>
          )}

          {/* Title + Heart Row (default variant) */}
          <div className="flex items-start justify-between gap-2">
            <Link
              href={dishHref}
              className="min-w-0 flex-1 rounded-md focus-visible:outline-none"
            >
              <div className="flex items-center gap-1.5">
                <DietaryBadge type={dish.dietary.type} compact />
                <h3 className="truncate text-[16px] sm:text-[17px] font-bold leading-snug text-[var(--qruchi-text-primary)]">
                  {dish.name}
                </h3>
              </div>
            </Link>

            {variant === "default" && (
              <motion.button
                type="button"
                onClick={handleToggleFav}
                whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                animate={
                  isFav && !prefersReduced ? { scale: [1, 1.2, 1] } : undefined
                }
                transition={{ duration: 0.18 }}
                aria-label={
                  isFav
                    ? `Remove ${dish.name} from favourites`
                    : `Save ${dish.name} to favourites`
                }
                aria-pressed={isFav}
                className="-mr-1.5 -mt-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)]"
              >
                <Heart
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isFav
                      ? "fill-[#FF9500] text-[#FF9500]"
                      : "text-[var(--qruchi-text-secondary)]"
                  )}
                />
              </motion.button>
            )}
          </div>

          {/* 2-line truncated description */}
          <Link href={dishHref} className="block">
            <p className="mt-0.5 line-clamp-2 text-[13px] sm:text-[14px] leading-relaxed text-[var(--qruchi-text-secondary)]">
              {dish.shortDescription}
            </p>
          </Link>
        </div>

        {/* Aligned Bottom Row: Badges + Price + Add Button */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {variant === "default" && promoBadge}
            <div className="flex items-baseline gap-1.5">
              <span className="text-[18px] sm:text-[19px] font-bold text-[var(--qruchi-price)]">
                {formatMinorPrice(dish.priceMinor, restaurant.currency)}
              </span>
              {dish.originalPriceMinor &&
                dish.originalPriceMinor > dish.priceMinor && (
                  <span className="text-xs line-through text-[var(--qruchi-text-secondary)]">
                    {formatMinorPrice(
                      dish.originalPriceMinor,
                      restaurant.currency
                    )}
                  </span>
                )}
            </div>
            {dish.customisationGroups.length > 0 && dish.isAvailable && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[var(--qruchi-text-secondary)]">
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                Customisable
              </span>
            )}
          </div>

          {restaurant.isOrderingEnabled ? (
            dish.isAvailable ? (
              <motion.button
                type="button"
                onClick={handleAddClick}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                animate={
                  justAdded && !prefersReduced
                    ? { scale: [1, 1.08, 1] }
                    : undefined
                }
                transition={{ duration: 0.18 }}
                aria-label={`Add ${dish.name} to cart`}
                className={cn(
                  "blob-btn inline-flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-[14px] px-3 text-sm font-semibold shrink-0",
                  justAdded
                    ? "bg-[#218653] text-white border-[#218653]"
                    : "blob-btn--primary"
                )}
              >
                <span className="blob-btn__content">
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span className="text-xs">Added</span>
                    </>
                  ) : (
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                {!justAdded && <BlobLayers />}
              </motion.button>
            ) : (
              <span className="inline-flex h-9 items-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] px-3 text-xs font-semibold text-[var(--qruchi-text-secondary)]">
                Sold Out
              </span>
            )
          ) : (
            <Link
              href={dishHref}
              className="blob-btn blob-btn--secondary inline-flex h-10 items-center rounded-[12px] px-3 text-xs font-semibold"
            >
              <span className="blob-btn__content">Details</span>
              <BlobLayers />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
