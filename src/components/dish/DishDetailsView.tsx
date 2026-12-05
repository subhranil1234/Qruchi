"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  CircleDot,
  ConciergeBell,
  Flame,
  Heart,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type {
  CustomisationGroup,
  MenuItem,
  SelectedCustomisation,
} from "@/types";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { useCartStore } from "@/stores/cart-store";
import { EMPTY_FAVOURITE_IDS, useFavouritesStore } from "@/stores/favourites-store";
import { formatMinorPrice } from "@/lib/currency";
import { buildDefaultCustomisations, buildMenuHref } from "@/lib/menu-utils";
import { DishImage } from "@/components/ui/DishImage";
import { PromoBadge } from "@/components/ui/PromoBadge";
import { BlobButton, BlobLayers } from "@/components/ui/BlobButton";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { cn } from "@/lib/cn";

interface DishDetailsViewProps {
  dish: MenuItem;
}

export function DishDetailsView({ dish }: DishDetailsViewProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { restaurant, tableContext } = useRestaurantContext();

  const addItem = useCartStore((s) => s.addItem);
  const favIds = useFavouritesStore(
    (s) => s.favouriteIdsByRestaurant[restaurant.id] ?? EMPTY_FAVOURITE_IDS
  );
  const favHydrated = useFavouritesStore((s) => s.hasHydrated);
  const toggleFavourite = useFavouritesStore((s) => s.toggleFavourite);

  const isFav = favHydrated && favIds.includes(dish.id);

  const [quantity, setQuantity] = useState(1);
  const [selectedMap, setSelectedMap] = useState<Record<string, string[]>>(
    () => {
      const defaults = buildDefaultCustomisations(dish.customisationGroups);
      const map: Record<string, string[]> = {};
      defaults.forEach((d) => {
        map[d.groupId] = d.selectedOptionIds;
      });
      return map;
    }
  );
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(
    dish.customisationGroups[0]?.id ?? null
  );
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [addedSuccess, setAddedSuccess] = useState(false);

  const selectedCustomisations = useMemo<SelectedCustomisation[]>(() => {
    return dish.customisationGroups
      .map((group) => {
        const chosenIds = selectedMap[group.id] ?? [];
        const chosenOptions = group.options.filter((opt) =>
          chosenIds.includes(opt.id)
        );
        if (chosenOptions.length === 0) return null;
        return {
          groupId: group.id,
          groupTitle: group.title,
          selectedOptionIds: chosenOptions.map((o) => o.id),
          selectedLabels: chosenOptions.map((o) => o.label),
          priceDeltaMinor: chosenOptions.reduce(
            (sum, o) => sum + o.priceDeltaMinor,
            0
          ),
        };
      })
      .filter((entry): entry is SelectedCustomisation => entry !== null);
  }, [dish.customisationGroups, selectedMap]);

  const customisationDeltaMinor = selectedCustomisations.reduce(
    (sum, g) => sum + g.priceDeltaMinor,
    0
  );
  const unitTotalMinor = dish.priceMinor + customisationDeltaMinor;
  const grandTotalMinor = unitTotalMinor * quantity;

  const handleToggleOption = (
    group: CustomisationGroup,
    optionId: string
  ) => {
    setSelectedMap((prev) => {
      const current = prev[group.id] ?? [];
      if (group.type === "single") {
        // If optional single-choice and clicked again, allow deselect
        if (!group.required && current.includes(optionId)) {
          return { ...prev, [group.id]: [] };
        }
        return { ...prev, [group.id]: [optionId] };
      }

      // Multiple-choice toggle
      const exists = current.includes(optionId);
      if (exists) {
        return {
          ...prev,
          [group.id]: current.filter((id) => id !== optionId),
        };
      }
      if (group.maxSelect && current.length >= group.maxSelect) {
        return {
          ...prev,
          [group.id]: [...current.slice(1), optionId],
        };
      }
      return {
        ...prev,
        [group.id]: [...current, optionId],
      };
    });
  };

  const handleAddToCart = () => {
    if (!dish.isAvailable || !restaurant.isOrderingEnabled) return;

    addItem({
      restaurantId: restaurant.id,
      dishId: dish.id,
      dishName: dish.name,
      dishImageUrl: dish.imageUrl,
      basePriceMinor: dish.priceMinor,
      quantity,
      selectedCustomisations,
      specialInstructions,
      dietaryType: dish.dietary.type,
    });

    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3200);
  };

  const base = `/menu/${restaurant.slug}`;
  const cartHref = buildMenuHref(`${base}/cart`, tableContext.tableNumber);

  // Build dietary items only when supplied in data (Section 13)
  const dietaryItems: {
    key: string;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: "type",
      label:
        dish.dietary.type === "veg"
          ? "Veg"
          : dish.dietary.type === "vegan"
            ? "Vegan"
            : dish.dietary.type === "egg"
              ? "Egg"
              : "Non-Veg",
      icon:
        dish.dietary.type === "veg" || dish.dietary.type === "vegan" ? (
          <Leaf className="h-4 w-4 text-[#218653]" aria-hidden="true" />
        ) : (
          <CircleDot
            className="h-4 w-4 text-[#C0392B] dark:text-[#F2746B]"
            aria-hidden="true"
          />
        ),
    },
  ];

  if (dish.dietary.spiceLevel && dish.dietary.spiceLevel !== "none") {
    dietaryItems.push({
      key: "spice",
      label:
        dish.dietary.spiceLevel.charAt(0).toUpperCase() +
        dish.dietary.spiceLevel.slice(1),
      icon: <Flame className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />,
    });
  }

  if (dish.dietary.servingSize) {
    dietaryItems.push({
      key: "serving",
      label: dish.dietary.servingSize,
      icon: (
        <ConciergeBell
          className="h-4 w-4 text-[var(--qruchi-price)]"
          aria-hidden="true"
        />
      ),
    });
  }

  if (typeof dish.dietary.calories === "number") {
    dietaryItems.push({
      key: "calories",
      label: `~${dish.dietary.calories} kcal`,
      icon: <Flame className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />,
    });
  }

  return (
    <div className="pb-28 md:pb-12">
      {/* Top Overlay Navigation Bar */}
      <div className="md:px-6 md:pt-4">
        <div className="relative md:grid md:grid-cols-12 md:gap-8">
          {/* Left / Top Hero Food Photo */}
          <div className="relative md:col-span-5">
            <div className="flex items-center justify-between px-4 py-3 md:hidden">
              <button
                type="button"
                onClick={() => router.back()}
                aria-label="Go back"
                className="inline-flex h-11 w-11 -ml-2 items-center justify-center rounded-full bg-[var(--qruchi-card)]/90 text-[var(--qruchi-text-primary)] shadow-[var(--qruchi-shadow)]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <motion.button
                type="button"
                onClick={() => toggleFavourite(restaurant.id, dish.id)}
                whileTap={prefersReduced ? undefined : { scale: 0.85 }}
                aria-label={
                  isFav ? "Remove from favourites" : "Save to favourites"
                }
                aria-pressed={isFav}
                className="inline-flex h-11 w-11 -mr-1 items-center justify-center rounded-full bg-[var(--qruchi-card)]/90 text-[var(--qruchi-text-primary)] shadow-[var(--qruchi-shadow)]"
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    isFav && "fill-[#FF9500] text-[#FF9500]"
                  )}
                />
              </motion.button>
            </div>

            <div className="relative h-64 sm:h-80 md:h-[420px] w-full overflow-hidden rounded-b-[28px] md:rounded-[24px] border-b md:border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] shadow-[var(--qruchi-shadow)]">
              <DishImage
                src={dish.imageUrl}
                alt={dish.name}
                priority
                sizes="(max-width: 768px) 100vw, 480px"
                className="object-cover"
              />
              {!dish.isAvailable && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#18221C]">
                    Currently Unavailable
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right / Main Details Column */}
          <FadeUp className="px-4 pt-5 md:col-span-7 md:px-0 md:pt-0">
            {/* Desktop Back & Fav row */}
            <div className="hidden md:flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-4 text-sm font-semibold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Menu</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavourite(restaurant.id, dish.id)}
                aria-pressed={isFav}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-4 text-sm font-semibold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    isFav && "fill-[#FF9500] text-[#FF9500]"
                  )}
                  aria-hidden="true"
                />
                <span>{isFav ? "Saved" : "Save"}</span>
              </button>
            </div>

            {/* Promo Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {dish.isChefSpecial && <PromoBadge variant="chef-special" />}
              {dish.isBestseller && <PromoBadge variant="bestseller" />}
              {dish.offer && (
                <PromoBadge variant="offer" label={dish.offer.badgeText} />
              )}
            </div>

            {/* Dish Name + Right-Aligned Price */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-[26px] sm:text-[30px] font-bold leading-tight text-[var(--qruchi-text-primary)]">
                  {dish.name}
                </h1>
                {dish.bengaliName && (
                  <p className="font-bengali mt-0.5 text-sm font-medium text-[var(--qruchi-text-secondary)]">
                    {dish.bengaliName}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <p className="text-[24px] sm:text-[26px] font-bold text-[var(--qruchi-price)]">
                  {formatMinorPrice(dish.priceMinor, restaurant.currency)}
                </p>
                {dish.originalPriceMinor &&
                  dish.originalPriceMinor > dish.priceMinor && (
                    <p className="text-xs line-through text-[var(--qruchi-text-secondary)]">
                      {formatMinorPrice(
                        dish.originalPriceMinor,
                        restaurant.currency
                      )}
                    </p>
                  )}
              </div>
            </div>

            {/* Full Description */}
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--qruchi-text-secondary)]">
              {dish.fullDescription}
            </p>

            {/* Dietary Information Panel (Soft Sage) */}
            <div className="mt-5 rounded-[20px] bg-[var(--qruchi-surface-secondary)] border border-[var(--qruchi-border)]/70 p-3.5">
              <div
                className="grid divide-x divide-[var(--qruchi-border)]"
                style={{
                  gridTemplateColumns: `repeat(${dietaryItems.length}, minmax(0, 1fr))`,
                }}
              >
                {dietaryItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-col items-center justify-center gap-1 px-1.5 text-center"
                  >
                    {item.icon}
                    <span className="text-xs sm:text-[13px] font-semibold text-[var(--qruchi-text-primary)]">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
              {dish.dietary.allergens && dish.dietary.allergens.length > 0 && (
                <p className="mt-2.5 border-t border-[var(--qruchi-border)] pt-2 text-center text-[11px] font-medium text-[var(--qruchi-text-secondary)]">
                  Contains: {dish.dietary.allergens.join(", ")}
                </p>
              )}
            </div>

            {/* Customise Your Order */}
            {(dish.customisationGroups.length > 0 ||
              dish.allowSpecialInstructions) && (
              <section
                aria-label="Customise Your Order"
                className="mt-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[19px] font-bold text-[var(--qruchi-price)]">
                    Customise Your Order
                  </h2>
                  {customisationDeltaMinor > 0 && (
                    <span className="text-xs font-semibold text-[#FF9500]">
                      +{formatMinorPrice(customisationDeltaMinor, restaurant.currency)} add-ons
                    </span>
                  )}
                </div>

                {dish.customisationGroups.map((group) => {
                  const isExpanded = expandedGroupId === group.id;
                  const chosenIds = selectedMap[group.id] ?? [];
                  const chosenLabels = group.options
                    .filter((o) => chosenIds.includes(o.id))
                    .map((o) => o.label);

                  return (
                    <div
                      key={group.id}
                      className="overflow-hidden rounded-[18px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] shadow-[var(--qruchi-shadow)]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGroupId(isExpanded ? null : group.id)
                        }
                        aria-expanded={isExpanded}
                        className="flex w-full min-h-[54px] items-center justify-between gap-3 px-4 py-3 text-left"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[15px] font-bold text-[var(--qruchi-text-primary)]">
                              {group.title}
                            </span>
                            {group.required && (
                              <span className="rounded-full bg-[var(--qruchi-surface-secondary)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--qruchi-price)]">
                                Required
                              </span>
                            )}
                          </div>
                          {chosenLabels.length > 0 && (
                            <p className="mt-0.5 truncate text-xs font-medium text-[var(--qruchi-price)]">
                              {chosenLabels.join(", ")}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 text-xs font-semibold text-[var(--qruchi-text-secondary)]">
                          <span>{chosenLabels.length > 0 ? "Edit" : "Select"}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-200",
                              isExpanded && "rotate-180"
                            )}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="border-t border-[var(--qruchi-border)] px-3 py-2.5 space-y-1.5"
                          >
                            {group.options.map((opt) => {
                              const selected = chosenIds.includes(opt.id);
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={!opt.isAvailable}
                                  onClick={() =>
                                    handleToggleOption(group, opt.id)
                                  }
                                  role={
                                    group.type === "single"
                                      ? "radio"
                                      : "checkbox"
                                  }
                                  aria-checked={selected}
                                  className={cn(
                                    "flex w-full min-h-[44px] items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors",
                                    selected
                                      ? "bg-[var(--qruchi-surface-secondary)] font-semibold text-[var(--qruchi-text-primary)]"
                                      : "hover:bg-[var(--qruchi-surface-secondary)]/50 text-[var(--qruchi-text-primary)]",
                                    !opt.isAvailable && "opacity-45 cursor-not-allowed"
                                  )}
                                >
                                  <span className="flex items-center gap-2.5">
                                    <span
                                      className={cn(
                                        "inline-flex h-5 w-5 items-center justify-center border-2 transition-colors",
                                        group.type === "single"
                                          ? "rounded-full"
                                          : "rounded-md",
                                        selected
                                          ? "border-[var(--qruchi-primary)] bg-[var(--qruchi-primary)] text-white"
                                          : "border-[var(--qruchi-border)]"
                                      )}
                                      aria-hidden="true"
                                    >
                                      {selected && <Check className="h-3 w-3" />}
                                    </span>
                                    <span>{opt.label}</span>
                                  </span>

                                  <span className="text-xs font-bold text-[var(--qruchi-price)]">
                                    {opt.priceDeltaMinor > 0
                                      ? `+${formatMinorPrice(
                                          opt.priceDeltaMinor,
                                          restaurant.currency
                                        )}`
                                      : "Included"}
                                  </span>
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {/* Special Instructions */}
                {dish.allowSpecialInstructions && (
                  <div className="rounded-[18px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 shadow-[var(--qruchi-shadow)]">
                    <label
                      htmlFor="special-instructions"
                      className="block text-sm font-bold text-[var(--qruchi-text-primary)] mb-2"
                    >
                      Special Instructions (Optional)
                    </label>
                    <textarea
                      id="special-instructions"
                      rows={2}
                      maxLength={140}
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="E.g. Extra kasundi on the side, less spicy..."
                      className="w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] p-3 text-sm text-[var(--qruchi-text-primary)] placeholder:text-[var(--qruchi-text-secondary)] resize-none"
                    />
                  </div>
                )}
              </section>
            )}

            {/* Added-to-cart Confirmation Banner */}
            <AnimatePresence>
              {addedSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[var(--qruchi-surface-secondary)] border border-[var(--qruchi-primary)]/30 px-4 py-3"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--qruchi-price)]">
                    <Sparkles className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />
                    <span>Added {quantity} × {dish.name} to cart</span>
                  </div>
                  <Link
                    href={cartHref}
                    className="text-xs font-bold text-[#FF9500] underline underline-offset-2 shrink-0"
                  >
                    View Cart →
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Desktop Action Row */}
            <div className="hidden md:flex items-center gap-4 mt-7 pt-5 border-t border-[var(--qruchi-border)]">
              {restaurant.isOrderingEnabled ? (
                dish.isAvailable ? (
                  <>
                    <div className="inline-flex h-12 items-center rounded-full border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-2 shadow-[var(--qruchi-shadow)]">
                      <BlobButton
                        variant="secondary"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        ariaLabel="Decrease quantity"
                        className="inline-flex h-10 w-10 rounded-full"
                      >
                        <Minus className="h-4 w-4" />
                      </BlobButton>
                      <span
                        aria-live="polite"
                        className="w-9 text-center text-base font-bold text-[var(--qruchi-text-primary)]"
                      >
                        {quantity}
                      </span>
                      <BlobButton
                        variant="secondary"
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        ariaLabel="Increase quantity"
                        className="inline-flex h-10 w-10 rounded-full"
                      >
                        <Plus className="h-4 w-4" />
                      </BlobButton>
                    </div>

                    <motion.button
                      type="button"
                      onClick={handleAddToCart}
                      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                      className="blob-btn blob-btn--primary flex-1 inline-flex h-12 rounded-[14px] px-6 text-base font-bold shadow-sm"
                    >
                      <span className="blob-btn__content gap-2.5">
                        <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                        <span>
                          Add to Cart •{" "}
                          {formatMinorPrice(grandTotalMinor, restaurant.currency)}
                        </span>
                      </span>
                      <BlobLayers />
                    </motion.button>
                  </>
                ) : (
                  <div className="w-full rounded-[14px] border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] py-3.5 text-center text-sm font-semibold text-[var(--qruchi-text-secondary)]">
                    This dish is currently unavailable
                  </div>
                )
              ) : (
                <div className="w-full rounded-[14px] border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] py-3.5 text-center text-sm font-semibold text-[var(--qruchi-text-primary)]">
                  Menu-Only Mode — Ordering is disabled for this venue
                </div>
              )}
            </div>
          </FadeUp>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (matches Screen 03 mockup) */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[var(--qruchi-border)] bg-[var(--qruchi-nav)]/95 backdrop-blur-md px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {restaurant.isOrderingEnabled ? (
          dish.isAvailable ? (
            <div className="mx-auto flex max-w-lg items-center gap-3">
              {/* Quantity Pill */}
              <div className="inline-flex h-12 items-center rounded-full border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-1.5 shadow-[var(--qruchi-shadow)]">
                <BlobButton
                  variant="secondary"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  ariaLabel="Decrease quantity"
                  className="inline-flex h-10 w-10 rounded-full"
                >
                  <Minus className="h-4 w-4" />
                </BlobButton>
                <span
                  aria-live="polite"
                  className="w-8 text-center text-base font-bold text-[var(--qruchi-text-primary)]"
                >
                  {quantity}
                </span>
                <BlobButton
                  variant="secondary"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  ariaLabel="Increase quantity"
                  className="inline-flex h-10 w-10 rounded-full"
                >
                  <Plus className="h-4 w-4" />
                </BlobButton>
              </div>

              {/* Add to Cart Button */}
              <motion.button
                type="button"
                onClick={handleAddToCart}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="blob-btn blob-btn--primary flex-1 inline-flex h-12 rounded-[14px] px-4 text-[15px] font-bold shadow-sm"
              >
                <span className="blob-btn__content gap-2">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  <span>
                    Add to Cart •{" "}
                    {formatMinorPrice(grandTotalMinor, restaurant.currency)}
                  </span>
                </span>
                <BlobLayers />
              </motion.button>
            </div>
          ) : (
            <div className="rounded-[14px] border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] py-3 text-center text-sm font-semibold text-[var(--qruchi-text-secondary)]">
              Currently Unavailable
            </div>
          )
        ) : (
          <div className="rounded-[14px] border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] py-3 text-center text-xs font-semibold text-[var(--qruchi-text-primary)]">
            Menu-Only Mode — Ask your server to place an order
          </div>
        )}
      </div>
    </div>
  );
}
