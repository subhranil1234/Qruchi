export type ServiceMode = "dine-in" | "takeaway";

export type DietaryType = "veg" | "non-veg" | "vegan" | "egg";

export type SpiceLevel = "none" | "mild" | "medium" | "spicy";

export type ThemeMode = "light" | "dark";

export type OrderStatus = "pending_confirmation" | "confirmed" | "rejected";

export type PaymentStatus =
  | "awaiting_payment"
  | "payment_processing"
  | "payment_failed"
  | "payment_expired"
  | "paid";

export type OrderFlowStage = OrderStatus | PaymentStatus;

export interface CurrencyConfig {
  code: string;
  symbol: string;
  /** Number of minor units in 1 major unit (e.g., 100 paise per 1 INR). */
  minorUnitFactor: number;
  locale: string;
}

export interface DietaryInformation {
  type: DietaryType;
  spiceLevel?: SpiceLevel;
  servingSize?: string;
  calories?: number;
  allergens?: string[];
}

export interface CustomisationOption {
  id: string;
  label: string;
  priceDeltaMinor: number;
  isDefault?: boolean;
  isAvailable: boolean;
}

export interface CustomisationGroup {
  id: string;
  title: string;
  type: "single" | "multiple";
  required: boolean;
  minSelect?: number;
  maxSelect?: number;
  options: CustomisationOption[];
}

export interface OfferInfo {
  id: string;
  badgeText: string;
  title: string;
  discountType: "percentage" | "flat" | "combo";
  discountValue: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string;
  name: string;
  bengaliName?: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  fallbackImageUrl?: string;
  priceMinor: number;
  originalPriceMinor?: number;
  isAvailable: boolean;
  dietary: DietaryInformation;
  isBestseller: boolean;
  isChefSpecial: boolean;
  isFeatured: boolean;
  offer?: OfferInfo;
  tags: string[];
  customisationGroups: CustomisationGroup[];
  allowSpecialInstructions?: boolean;
  preparationTimeMinutes?: number;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  slug: string;
  name: string;
  bengaliName?: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}

export interface RestaurantTheme {
  primary: string;
  primaryDark: string;
  accent: string;
  background: string;
  secondarySurface: string;
  accentSurface: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  cardSurface: string;
  darkBackground: string;
  darkCardSurface: string;
  darkNavSurface: string;
  darkTextPrimary: string;
  darkTextSecondary: string;
}

export interface OpeningHour {
  day: string;
  hours: string;
  isClosed?: boolean;
}

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  bengaliSubtitle?: string;
  description: string;
  story: string;
  logoUrl?: string;
  bannerImageUrl: string;
  address: string;
  phone: string;
  email: string;
  openingHours: OpeningHour[];
  currency: CurrencyConfig;
  /** Tax rate in basis points (e.g., 500 = 5.00%). */
  taxRateBasisPoints: number;
  taxLabel: string;
  enabledServiceModes: ServiceMode[];
  isOrderingEnabled: boolean;
  googleReviewUrl?: string;
  theme?: Partial<RestaurantTheme>;
  highlights: string[];
}

export interface TableContext {
  tableNumber: string | null;
  isDetectedFromQr: boolean;
  restaurantSlug: string;
}

export interface SelectedCustomisation {
  groupId: string;
  groupTitle: string;
  selectedOptionIds: string[];
  selectedLabels: string[];
  priceDeltaMinor: number;
}

export interface CartItem {
  cartItemId: string;
  restaurantId: string;
  dishId: string;
  dishName: string;
  dishImageUrl: string;
  basePriceMinor: number;
  unitTotalMinor: number;
  quantity: number;
  selectedCustomisations: SelectedCustomisation[];
  specialInstructions: string;
  dietaryType: DietaryType;
}

export interface FilterState {
  dietary: "all" | "veg" | "non-veg";
  bestsellersOnly: boolean;
  chefsSpecialOnly: boolean;
  availableOnly: boolean;
  offersOnly: boolean;
  spiceLevel: SpiceLevel | "all";
  maxPriceMinor: number | null;
}

export interface CustomerPreferences {
  theme: ThemeMode;
  serviceModeByRestaurant: Record<string, ServiceMode>;
}

export interface MockOrder {
  tokenNumber: number;
  tokenDate: string;
  orderReference: string;
  restaurantId: string;
  restaurantName: string;
  restaurantTagline?: string;
  tableNumber: string | null;
  serviceMode: ServiceMode;
  items: CartItem[];
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  taxLabel: string;
  placedAtIso: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus | null;
  rejectionReason?: string;
  paymentReference?: string;
  confirmedAtIso?: string;
  rejectedAtIso?: string;
  paidAtIso?: string;
  reviewDismissed?: boolean;
  isDemoOnly: true;
}
