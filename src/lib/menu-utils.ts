import type {
  CustomisationGroup,
  FilterState,
  MenuCategory,
  MenuItem,
  SelectedCustomisation,
} from "@/types";

export const DEFAULT_FILTER_STATE: FilterState = {
  dietary: "all",
  bestsellersOnly: false,
  chefsSpecialOnly: false,
  availableOnly: false,
  offersOnly: false,
  spiceLevel: "all",
  maxPriceMinor: null,
};

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.dietary !== "all") count += 1;
  if (filters.bestsellersOnly) count += 1;
  if (filters.chefsSpecialOnly) count += 1;
  if (filters.availableOnly) count += 1;
  if (filters.offersOnly) count += 1;
  if (filters.spiceLevel !== "all") count += 1;
  if (filters.maxPriceMinor !== null) count += 1;
  return count;
}

export function filterMenuItems(
  items: MenuItem[],
  categories: MenuCategory[],
  options: {
    categoryId?: string | null;
    searchQuery?: string;
    filters?: FilterState;
  }
): MenuItem[] {
  const { categoryId, searchQuery = "", filters = DEFAULT_FILTER_STATE } = options;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return items.filter((item) => {
    if (categoryId && categoryId !== "all" && item.categoryId !== categoryId) {
      return false;
    }

    if (normalizedQuery) {
      const category = categoryMap.get(item.categoryId);
      const haystack = [
        item.name,
        item.bengaliName ?? "",
        item.shortDescription,
        item.fullDescription,
        category?.name ?? "",
        category?.bengaliName ?? "",
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    if (filters.dietary === "veg") {
      if (item.dietary.type !== "veg" && item.dietary.type !== "vegan") {
        return false;
      }
    } else if (filters.dietary === "non-veg") {
      if (item.dietary.type !== "non-veg" && item.dietary.type !== "egg") {
        return false;
      }
    }

    if (filters.bestsellersOnly && !item.isBestseller) return false;
    if (filters.chefsSpecialOnly && !item.isChefSpecial) return false;
    if (filters.availableOnly && !item.isAvailable) return false;
    if (filters.offersOnly && !item.offer) return false;

    if (
      filters.spiceLevel !== "all" &&
      item.dietary.spiceLevel !== filters.spiceLevel
    ) {
      return false;
    }

    if (
      filters.maxPriceMinor !== null &&
      item.priceMinor > filters.maxPriceMinor
    ) {
      return false;
    }

    return true;
  });
}

export function buildDefaultCustomisations(
  groups: CustomisationGroup[]
): SelectedCustomisation[] {
  return groups
    .map((group) => {
      const defaults = group.options.filter((o) => o.isDefault && o.isAvailable);
      const selected =
        defaults.length > 0
          ? group.type === "single"
            ? [defaults[0]]
            : defaults
          : group.required && group.options.length > 0
            ? [group.options.find((o) => o.isAvailable) ?? group.options[0]]
            : [];

      if (selected.length === 0) return null;

      return {
        groupId: group.id,
        groupTitle: group.title,
        selectedOptionIds: selected.map((o) => o.id),
        selectedLabels: selected.map((o) => o.label),
        priceDeltaMinor: selected.reduce((sum, o) => sum + o.priceDeltaMinor, 0),
      };
    })
    .filter((entry): entry is SelectedCustomisation => entry !== null);
}

export function computeCartItemKey(
  restaurantId: string,
  dishId: string,
  selectedCustomisations: SelectedCustomisation[],
  specialInstructions: string
): string {
  const customKey = selectedCustomisations
    .slice()
    .sort((a, b) => a.groupId.localeCompare(b.groupId))
    .map(
      (group) =>
        `${group.groupId}:${group.selectedOptionIds.slice().sort().join(",")}`
    )
    .join("|");
  const noteKey = specialInstructions.trim().toLowerCase();
  return `${restaurantId}__${dishId}__${customKey}__${noteKey}`;
}

export function formatTableDisplay(tableNumber: string | null): string {
  if (!tableNumber) return "Browse Mode";
  const cleaned = tableNumber.trim();
  if (!cleaned) return "Browse Mode";
  return `Table ${cleaned.padStart(2, "0")}`;
}

export function buildMenuHref(
  basePath: string,
  tableNumber?: string | null,
  extraParams?: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  if (tableNumber) {
    params.set("table", tableNumber);
  }
  if (extraParams) {
    Object.entries(extraParams).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, value);
      }
    });
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
