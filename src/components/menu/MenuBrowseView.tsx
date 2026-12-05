"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { FilterState, MenuCategory, MenuItem } from "@/types";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { useMenuUiStore } from "@/stores/menu-ui-store";
import { EMPTY_FAVOURITE_IDS, useFavouritesStore } from "@/stores/favourites-store";
import { DishCard } from "@/components/menu/DishCard";
import { FilterSheet } from "@/components/filters/FilterSheet";
import { BlobButton, BlobLayers } from "@/components/ui/BlobButton";
import { StaggerContainer, StaggerItem } from "@/components/animations/MotionPrimitives";
import {
  DEFAULT_FILTER_STATE,
  buildMenuHref,
  countActiveFilters,
  filterMenuItems,
} from "@/lib/menu-utils";
import { cn } from "@/lib/cn";

interface MenuBrowseViewProps {
  categories: MenuCategory[];
  menuItems: MenuItem[];
}

export function MenuBrowseView({
  categories,
  menuItems,
}: MenuBrowseViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { restaurant, tableContext } = useRestaurantContext();

  const selectedSlug = searchParams.get("category") ?? "all";
  const urlFilterPreset = searchParams.get("filter");

  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const searchQuery = useMenuUiStore(
    (s) => s.searchByRestaurant[restaurant.id] ?? ""
  );
  const setSearchQuery = useMenuUiStore((s) => s.setSearchQuery);
  const filters = useMenuUiStore(
    (s) => s.filtersByRestaurant[restaurant.id] ?? DEFAULT_FILTER_STATE
  );
  const setFilters = useMenuUiStore((s) => s.setFilters);
  const resetFilters = useMenuUiStore((s) => s.resetFilters);

  const favIds = useFavouritesStore(
    (s) => s.favouriteIdsByRestaurant[restaurant.id] ?? EMPTY_FAVOURITE_IDS
  );
  const favHydrated = useFavouritesStore((s) => s.hasHydrated);

  // Sync URL ?filter=bestsellers|offers
  useEffect(() => {
    if (urlFilterPreset === "bestsellers") {
      setFilters(restaurant.id, {
        ...DEFAULT_FILTER_STATE,
        bestsellersOnly: true,
      });
    } else if (urlFilterPreset === "offers") {
      setFilters(restaurant.id, {
        ...DEFAULT_FILTER_STATE,
        offersOnly: true,
      });
    }
  }, [urlFilterPreset, restaurant.id, setFilters]);

  // Keep active category tab centered/visible
  useEffect(() => {
    const btn = tabRefs.current[selectedSlug];
    if (btn) {
      btn.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [selectedSlug]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const activeCategory = useMemo(() => {
    if (selectedSlug === "all") return null;
    return categories.find((c) => c.slug === selectedSlug) ?? null;
  }, [categories, selectedSlug]);

  const filteredDishes = useMemo(() => {
    return filterMenuItems(menuItems, categories, {
      categoryId: activeCategory?.id ?? "all",
      searchQuery,
      filters,
    });
  }, [menuItems, categories, activeCategory, searchQuery, filters]);

  const activeFilterCount = countActiveFilters(filters);
  const base = `/menu/${restaurant.slug}`;

  const handleSelectCategory = (slug: string) => {
    const nextHref = buildMenuHref(
      `${base}/browse`,
      tableContext.tableNumber,
      slug === "all" ? undefined : { category: slug }
    );
    router.replace(nextHref, { scroll: false });
  };

  const handleApplyFilters = (next: FilterState) => {
    setFilters(restaurant.id, next);
  };

  const activeFilterChips: { label: string; onClear: () => void }[] = [];
  if (filters.dietary !== "all") {
    activeFilterChips.push({
      label: filters.dietary === "veg" ? "Veg Only" : "Non-Veg",
      onClear: () => setFilters(restaurant.id, { ...filters, dietary: "all" }),
    });
  }
  if (filters.bestsellersOnly) {
    activeFilterChips.push({
      label: "Bestsellers",
      onClear: () =>
        setFilters(restaurant.id, { ...filters, bestsellersOnly: false }),
    });
  }
  if (filters.chefsSpecialOnly) {
    activeFilterChips.push({
      label: "Chef's Specials",
      onClear: () =>
        setFilters(restaurant.id, { ...filters, chefsSpecialOnly: false }),
    });
  }
  if (filters.offersOnly) {
    activeFilterChips.push({
      label: "Offers",
      onClear: () =>
        setFilters(restaurant.id, { ...filters, offersOnly: false }),
    });
  }
  if (filters.availableOnly) {
    activeFilterChips.push({
      label: "Available Only",
      onClear: () =>
        setFilters(restaurant.id, { ...filters, availableOnly: false }),
    });
  }
  if (filters.spiceLevel !== "all") {
    activeFilterChips.push({
      label: `Spice: ${filters.spiceLevel}`,
      onClear: () =>
        setFilters(restaurant.id, { ...filters, spiceLevel: "all" }),
    });
  }
  if (filters.maxPriceMinor !== null) {
    activeFilterChips.push({
      label: `Under ₹${filters.maxPriceMinor / 100}`,
      onClear: () =>
        setFilters(restaurant.id, { ...filters, maxPriceMinor: null }),
    });
  }

  return (
    <div className="min-h-screen">
      {/* Sticky Header + Category Tabs */}
      <div className="sticky top-0 md:top-[66px] z-30 bg-[var(--qruchi-bg)]/95 backdrop-blur-md border-b border-[var(--qruchi-border)]/70">
        {/* Top Row: Back + Menu Title + Favourites & Search Icons */}
        <div className="flex items-center justify-between px-4 md:px-6 pt-3 pb-2">
          <div className="flex items-center gap-2.5">
            <Link
              href={buildMenuHref(base, tableContext.tableNumber)}
              aria-label="Back to restaurant homepage"
              className="inline-flex h-11 w-11 -ml-2 items-center justify-center rounded-full text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
            <div>
              <h1 className="text-[24px] sm:text-[26px] font-bold leading-none text-[var(--qruchi-price)]">
                Menu
              </h1>
              <div
                aria-hidden="true"
                className="mt-1 h-[3px] w-7 rounded-full bg-[#FF9500]"
              />
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Link
              href={buildMenuHref(`${base}/favourites`, tableContext.tableNumber)}
              aria-label="Open favourites"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {favHydrated && favIds.length > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#FF9500]" />
              )}
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? "Hide search bar" : "Search menu"}
              aria-expanded={searchOpen}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors",
                searchOpen || searchQuery
                  ? "bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-price)]"
                  : "text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
              )}
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              aria-label="Open menu filters"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
            >
              <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
              {activeFilterCount > 0 && (
                <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF9500] px-1 text-[10px] font-bold text-[#18221C]">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Search Bar */}
        {(searchOpen || searchQuery.length > 0) && (
          <div className="px-4 md:px-6 pb-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--qruchi-text-secondary)]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(restaurant.id, e.target.value)}
                placeholder="Search dishes, ingredients, or tags..."
                aria-label="Search menu dishes"
                className="h-11 w-full rounded-[16px] border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] pl-10 pr-10 text-sm text-[var(--qruchi-text-primary)] placeholder:text-[var(--qruchi-text-secondary)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery(restaurant.id, "")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Horizontally Scrollable Category Pills */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-2 overflow-x-auto px-4 md:px-6 py-2.5 no-scrollbar"
        >
          <button
            ref={(el) => {
              tabRefs.current["all"] = el;
            }}
            role="tab"
            type="button"
            aria-selected={selectedSlug === "all"}
            onClick={() => handleSelectCategory("all")}
            className={cn(
              "blob-btn min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold",
              selectedSlug === "all"
                ? "blob-btn--selected shadow-xs"
                : "blob-btn--secondary"
            )}
          >
            <span className="blob-btn__content">All</span>
            <BlobLayers />
          </button>

          {categories.map((cat) => {
            const isSelected = selectedSlug === cat.slug;
            return (
              <button
                key={cat.id}
                ref={(el) => {
                  tabRefs.current[cat.slug] = el;
                }}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleSelectCategory(cat.slug)}
                className={cn(
                  "blob-btn min-h-[40px] shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold",
                  isSelected
                    ? "blob-btn--selected shadow-xs"
                    : "blob-btn--secondary"
                )}
              >
                <span className="blob-btn__content">{cat.name}</span>
                <BlobLayers />
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Heading + Active Filter Chips */}
      <div className="px-4 md:px-6 pt-4 pb-6">
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <div>
            <h2 className="text-[22px] sm:text-[24px] font-bold text-[var(--qruchi-price)]">
              {activeCategory ? activeCategory.name : "All Dishes"}
            </h2>
            {activeCategory?.bengaliName && (
              <p className="font-bengali text-xs text-[var(--qruchi-text-secondary)]">
                {activeCategory.bengaliName} — {activeCategory.description}
              </p>
            )}
          </div>
          <span className="shrink-0 text-sm font-medium text-[var(--qruchi-text-secondary)]">
            {filteredDishes.length}{" "}
            {filteredDishes.length === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Active filter indicator pills */}
        {activeFilterChips.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onClear}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[var(--qruchi-surface-accent)] px-3 py-1 text-xs font-semibold text-[var(--qruchi-badge-accent-text)]"
              >
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => resetFilters(restaurant.id)}
              className="text-xs font-semibold text-[var(--qruchi-price)] underline underline-offset-2 ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Dish Grid or Designed Empty State */}
        {filteredDishes.length > 0 ? (
          <StaggerContainer
            key={`${selectedSlug}-${activeFilterCount}-${searchQuery}`}
            className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
          >
            {filteredDishes.map((dish, idx) => (
              <StaggerItem key={dish.id}>
                <DishCard dish={dish} priority={idx < 4} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="mt-6 rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-8 text-center shadow-[var(--qruchi-shadow)]">
            <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-price)]">
              <UtensilsCrossed className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[var(--qruchi-text-primary)]">
              {searchQuery
                ? `No dishes match "${searchQuery}"`
                : activeFilterCount > 0
                  ? "No dishes match your active filters"
                  : "No dishes in this category yet"}
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-[var(--qruchi-text-secondary)]">
              {searchQuery || activeFilterCount > 0
                ? "Try clearing a filter or exploring all categories on the menu."
                : "Please select another category to continue exploring."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {(searchQuery || activeFilterCount > 0) && (
                <BlobButton
                  onClick={() => {
                    setSearchQuery(restaurant.id, "");
                    resetFilters(restaurant.id);
                  }}
                  className="inline-flex min-h-[44px] rounded-[14px] px-5 text-sm font-semibold"
                >
                  Clear Search &amp; Filters
                </BlobButton>
              )}
              {selectedSlug !== "all" && (
                <BlobButton
                  variant="secondary"
                  onClick={() => handleSelectCategory("all")}
                  className="inline-flex min-h-[44px] rounded-[14px] px-5 text-sm font-semibold"
                >
                  View All Categories
                </BlobButton>
              )}
            </div>
          </div>
        )}
      </div>

      <FilterSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        filters={filters}
        onApply={handleApplyFilters}
        items={menuItems}
        categories={categories}
        searchQuery={searchQuery}
        categoryId={activeCategory?.id ?? "all"}
      />
    </div>
  );
}
