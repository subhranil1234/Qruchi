"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ConciergeBell,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Tag,
  X,
} from "lucide-react";
import type { FilterState, MenuCategory, MenuItem } from "@/types";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { usePreferencesStore } from "@/stores/preferences-store";
import { useMenuUiStore } from "@/stores/menu-ui-store";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { DishImage } from "@/components/ui/DishImage";
import { DishCard } from "@/components/menu/DishCard";
import { FilterSheet } from "@/components/filters/FilterSheet";
import { BlobButton, BlobLayers, BlobLink } from "@/components/ui/BlobButton";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/animations/MotionPrimitives";
import {
  DEFAULT_FILTER_STATE,
  buildMenuHref,
  countActiveFilters,
  filterMenuItems,
} from "@/lib/menu-utils";
import { cn } from "@/lib/cn";

interface RestaurantHomeViewProps {
  categories: MenuCategory[];
  menuItems: MenuItem[];
  featuredItems: MenuItem[];
}

export function RestaurantHomeView({
  categories,
  menuItems,
  featuredItems,
}: RestaurantHomeViewProps) {
  const router = useRouter();
  const { restaurant, tableContext } = useRestaurantContext();

  const savedServiceMode = usePreferencesStore(
    (s) => s.serviceModeByRestaurant[restaurant.id]
  );
  const setServiceMode = usePreferencesStore((s) => s.setServiceMode);
  const hasHydrated = usePreferencesStore((s) => s.hasHydrated);

  const searchQuery = useMenuUiStore(
    (s) => s.searchByRestaurant[restaurant.id] ?? ""
  );
  const setSearchQuery = useMenuUiStore((s) => s.setSearchQuery);
  const filters = useMenuUiStore(
    (s) => s.filtersByRestaurant[restaurant.id] ?? DEFAULT_FILTER_STATE
  );
  const setFilters = useMenuUiStore((s) => s.setFilters);
  const resetFilters = useMenuUiStore((s) => s.resetFilters);

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const defaultMode = restaurant.enabledServiceModes[0] ?? "dine-in";
  const activeServiceMode =
    hasHydrated &&
    savedServiceMode &&
    restaurant.enabledServiceModes.includes(savedServiceMode)
      ? savedServiceMode
      : defaultMode;

  const activeFilterCount = countActiveFilters(filters);
  const isSearchingOrFiltering =
    searchQuery.trim().length > 0 || activeFilterCount > 0;

  const liveFilteredItems = useMemo(() => {
    if (!isSearchingOrFiltering) return [];
    return filterMenuItems(menuItems, categories, {
      searchQuery,
      filters,
    });
  }, [isSearchingOrFiltering, menuItems, categories, searchQuery, filters]);

  const base = `/menu/${restaurant.slug}`;
  const browseHref = buildMenuHref(`${base}/browse`, tableContext.tableNumber);

  const handleQuickFilterNav = (preset: "bestsellers" | "offers") => {
    const next: FilterState = {
      ...DEFAULT_FILTER_STATE,
      bestsellersOnly: preset === "bestsellers",
      offersOnly: preset === "offers",
    };
    setFilters(restaurant.id, next);
    setSearchQuery(restaurant.id, "");
    router.push(
      buildMenuHref(`${base}/browse`, tableContext.tableNumber, {
        filter: preset,
      })
    );
  };

  const handleApplyFilters = (next: FilterState) => {
    setFilters(restaurant.id, next);
  };

  return (
    <div className="pb-4">
      {/* A. Mobile Header — clickable, animated QRUCHI logo */}
      <header className="md:hidden flex items-center justify-between px-4 pt-3 pb-2">
        <QruchiLogo
          showSubtitle
          size="md"
          href={buildMenuHref(base, tableContext.tableNumber)}
          onClick={() => {
            setSearchQuery(restaurant.id, "");
            resetFilters(restaurant.id);
          }}
        />
      </header>

      {/* B. Restaurant Hero Banner */}
      <FadeUp className="px-4 md:px-6 pt-2 md:pt-5">
        <section
          aria-label={`${restaurant.name} overview`}
          className="relative h-44 sm:h-56 md:h-64 w-full overflow-hidden rounded-[24px] bg-[var(--qruchi-primary-dark)] shadow-[var(--qruchi-shadow)]"
        >
          <DishImage
            src={restaurant.bannerImageUrl}
            fallbackSrc="/images/restaurants/mirosh-cafe-hero.jpg"
            alt={`${restaurant.name} interior`}
            sizes="(max-width: 768px) 100vw, 1152px"
            priority
            className="object-cover object-center"
          />
          {/* Subtle bottom-left scrim for crisp text legibility without darkening whole image */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#062D1C]/90 via-[#062D1C]/35 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            {restaurant.bengaliSubtitle && (
              <p className="font-bengali text-xs sm:text-sm font-medium text-[#FAF6EF]/90">
                {restaurant.bengaliSubtitle}
              </p>
            )}
            <h1 className="font-display text-[30px] sm:text-[36px] md:text-[42px] font-bold leading-[1.12] tracking-tight text-white">
              {restaurant.name}
            </h1>
            <div
              aria-hidden="true"
              className="mt-1.5 mb-2 h-[3px] w-10 rounded-full bg-[#FF9500]"
            />
            <p className="text-[13px] sm:text-[15px] font-medium text-[#FAF6EF]/95">
              {restaurant.tagline}
            </p>
          </div>
        </section>
      </FadeUp>

      {/* Menu-only mode notice when ordering is disabled */}
      {!restaurant.isOrderingEnabled && (
        <div className="px-4 md:px-6 mt-3">
          <div className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] px-4 py-2.5 text-xs sm:text-sm font-medium text-[var(--qruchi-text-primary)]">
            <span className="font-bold text-[var(--qruchi-price)]">
              Menu-Only View:
            </span>{" "}
            Browse dishes and save favourites. Please place your order directly with your server.
          </div>
        </div>
      )}

      {/* C. Search Bar + Separate Filter Button */}
      <div className="px-4 md:px-6 mt-4">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--qruchi-text-secondary)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(restaurant.id, e.target.value)}
              placeholder="Search for dishes..."
              aria-label="Search for dishes"
              className="h-12 w-full rounded-[16px] border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] pl-10 pr-10 text-sm text-[var(--qruchi-text-primary)] placeholder:text-[var(--qruchi-text-secondary)] shadow-[var(--qruchi-shadow)] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery(restaurant.id, "")}
                aria-label="Clear search query"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="relative shrink-0">
            <BlobButton
              variant="secondary"
              onClick={() => setFilterSheetOpen(true)}
              ariaLabel={`Open menu filters${activeFilterCount > 0 ? ` (${activeFilterCount} active)` : ""}`}
              className="inline-flex h-12 w-12 rounded-[16px] shadow-[var(--qruchi-shadow)]"
            >
              <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            </BlobButton>
            {activeFilterCount > 0 && (
              <span className="pointer-events-none absolute -right-1.5 -top-1.5 z-10 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF9500] px-1 text-[10px] font-bold text-[#18221C] ring-2 ring-[var(--qruchi-bg)] shadow-xs">
                {activeFilterCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Live Instant Search & Filter Results Overlay Section */}
      {isSearchingOrFiltering ? (
        <section
          aria-label="Search results"
          className="px-4 md:px-6 mt-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[20px] font-bold text-[var(--qruchi-price)]">
                Matching Dishes
              </h2>
              <p className="text-xs text-[var(--qruchi-text-secondary)]">
                {liveFilteredItems.length}{" "}
                {liveFilteredItems.length === 1 ? "dish" : "dishes"} found
              </p>
            </div>
            <div className="flex items-center gap-2">
              <BlobButton
                variant="secondary"
                onClick={() => {
                  setSearchQuery(restaurant.id, "");
                  resetFilters(restaurant.id);
                }}
                className="min-h-[38px] rounded-full px-3.5 text-xs font-semibold"
              >
                Clear All
              </BlobButton>
              <BlobLink
                href={browseHref}
                className="inline-flex min-h-[38px] rounded-full px-3.5 text-xs font-semibold"
              >
                <span>Full Menu</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </BlobLink>
            </div>
          </div>

          {liveFilteredItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {liveFilteredItems.map((dish) => (
                <DishCard key={dish.id} dish={dish} />
              ))}
            </div>
          ) : (
            <div className="rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-8 text-center shadow-[var(--qruchi-shadow)]">
              <p className="text-base font-bold text-[var(--qruchi-text-primary)]">
                No matching dishes found
              </p>
              <p className="mt-1 text-sm text-[var(--qruchi-text-secondary)]">
                Try searching a different ingredient or clearing your active filters.
              </p>
              <BlobButton
                onClick={() => {
                  setSearchQuery(restaurant.id, "");
                  resetFilters(restaurant.id);
                }}
                className="mt-4 inline-flex min-h-[44px] rounded-[14px] px-5 text-sm font-semibold"
              >
                Reset Search &amp; Filters
              </BlobButton>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* D. Quick-Action Tiles (4 equal tiles) */}
          <section aria-label="Quick actions" className="px-4 md:px-6 mt-4">
            <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {/* 1. Dine In */}
              <button
                type="button"
                disabled={!restaurant.enabledServiceModes.includes("dine-in")}
                onClick={() => setServiceMode(restaurant.id, "dine-in")}
                aria-pressed={activeServiceMode === "dine-in"}
                className={cn(
                  "blob-btn blob-btn--secondary flex min-h-[78px] sm:min-h-[88px] rounded-[18px] p-2 text-center",
                  activeServiceMode === "dine-in"
                    ? "ring-2 ring-[var(--qruchi-primary)] shadow-xs"
                    : "opacity-90",
                  !restaurant.enabledServiceModes.includes("dine-in") &&
                    "opacity-45 cursor-not-allowed"
                )}
              >
                <span className="blob-btn__content flex-col gap-1.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--qruchi-card)] shadow-2xs">
                    <ConciergeBell
                      className="h-5 w-5 text-[#FF9500]"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-[12px] sm:text-[13px] font-semibold leading-tight">
                    Dine In
                  </span>
                </span>
                <BlobLayers />
              </button>

              {/* 2. Takeaway */}
              <button
                type="button"
                disabled={!restaurant.enabledServiceModes.includes("takeaway")}
                onClick={() => setServiceMode(restaurant.id, "takeaway")}
                aria-pressed={activeServiceMode === "takeaway"}
                className={cn(
                  "blob-btn blob-btn--secondary flex min-h-[78px] sm:min-h-[88px] rounded-[18px] p-2 text-center",
                  activeServiceMode === "takeaway"
                    ? "ring-2 ring-[var(--qruchi-primary)] shadow-xs"
                    : "opacity-90",
                  !restaurant.enabledServiceModes.includes("takeaway") &&
                    "opacity-45 cursor-not-allowed"
                )}
              >
                <span className="blob-btn__content flex-col gap-1.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--qruchi-card)] shadow-2xs">
                    <ShoppingBag
                      className="h-5 w-5 text-[var(--qruchi-price)]"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-[12px] sm:text-[13px] font-semibold leading-tight">
                    Takeaway
                  </span>
                </span>
                <BlobLayers />
              </button>

              {/* 3. Bestsellers */}
              <button
                type="button"
                onClick={() => handleQuickFilterNav("bestsellers")}
                className="blob-btn blob-btn--secondary flex min-h-[78px] sm:min-h-[88px] rounded-[18px] p-2 text-center"
              >
                <span className="blob-btn__content flex-col gap-1.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--qruchi-card)] shadow-2xs">
                    <Star
                      className="h-5 w-5 text-[#FF9500] fill-[#FF9500]/20"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-[12px] sm:text-[13px] font-semibold leading-tight">
                    Bestsellers
                  </span>
                </span>
                <BlobLayers />
              </button>

              {/* 4. Offers */}
              <button
                type="button"
                onClick={() => handleQuickFilterNav("offers")}
                className="blob-btn blob-btn--secondary flex min-h-[78px] sm:min-h-[88px] rounded-[18px] p-2 text-center"
              >
                <span className="blob-btn__content flex-col gap-1.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--qruchi-card)] shadow-2xs">
                    <Tag
                      className="h-5 w-5 text-[var(--qruchi-price)]"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-[12px] sm:text-[13px] font-semibold leading-tight">
                    Offers
                  </span>
                </span>
                <BlobLayers />
              </button>
            </div>
          </section>

          {/* E. Explore Menu (Image-based category tiles: 4 visible at a time on mobile, scrollable for all 6) */}
          <section aria-label="Explore Menu" className="mt-6">
            <div className="flex items-center justify-between px-4 md:px-6 mb-3">
              <h2 className="text-[20px] sm:text-[22px] font-bold text-[var(--qruchi-price)]">
                Explore Menu
              </h2>
              <Link
                href={browseHref}
                onClick={() => resetFilters(restaurant.id)}
                className="inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-[#FF9500] hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto px-4 md:px-6 pb-1 no-scrollbar md:grid md:grid-cols-6 md:gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={buildMenuHref(
                    `${base}/browse`,
                    tableContext.tableNumber,
                    { category: category.slug }
                  )}
                  onClick={() => resetFilters(restaurant.id)}
                  className="group flex w-[calc((100%-36px)/4)] min-w-[74px] md:w-auto shrink-0 flex-col items-center gap-2 text-center"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-[16px] border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] shadow-[var(--qruchi-shadow)] transition-transform duration-200 md:group-hover:-translate-y-0.5">
                    <DishImage
                      src={category.imageUrl}
                      alt={category.name}
                      sizes="(max-width: 768px) 96px, 180px"
                      className="transition-transform duration-300 md:group-hover:scale-105"
                    />
                  </div>
                  <span className="text-[12px] sm:text-[13px] font-semibold text-[var(--qruchi-text-primary)] leading-tight">
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* F. Today's Specials */}
          <section aria-label="Today's Specials" className="px-4 md:px-6 mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[20px] sm:text-[22px] font-bold text-[var(--qruchi-price)]">
                Today&apos;s Specials
              </h2>
              <span className="text-xs font-medium text-[var(--qruchi-text-secondary)]">
                {activeServiceMode === "dine-in" ? "Dine In" : "Takeaway"} Mode
              </span>
            </div>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {featuredItems.map((dish, idx) => (
                <StaggerItem key={dish.id}>
                  <DishCard dish={dish} variant="special" priority={idx < 2} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </section>
        </>
      )}

      <FilterSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        filters={filters}
        onApply={handleApplyFilters}
        items={menuItems}
        categories={categories}
        searchQuery={searchQuery}
      />
    </div>
  );
}
