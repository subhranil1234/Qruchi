"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Armchair,
  ArrowLeft,
  ConciergeBell,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { MenuItem } from "@/types";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { EMPTY_CART_ITEMS, useCartStore } from "@/stores/cart-store";
import { usePreferencesStore } from "@/stores/preferences-store";
import { calculateTaxMinor, formatMinorPrice } from "@/lib/currency";
import { buildMenuHref, formatTableDisplay } from "@/lib/menu-utils";
import { DishImage } from "@/components/ui/DishImage";
import { DietaryBadge } from "@/components/ui/DietaryBadge";
import { BlobButton, BlobLayers, BlobLink } from "@/components/ui/BlobButton";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { cn } from "@/lib/cn";

const QUICK_TABLES = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"];

interface CartViewProps {
  recommendedCandidates: MenuItem[];
}

export function CartView({ recommendedCandidates }: CartViewProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { restaurant, tableContext } = useRestaurantContext();

  const items = useCartStore(
    (s) => s.itemsByRestaurant[restaurant.id] ?? EMPTY_CART_ITEMS
  );
  const cartHydrated = useCartStore((s) => s.hasHydrated);
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const placeMockOrder = useCartStore((s) => s.placeMockOrder);

  const savedServiceMode = usePreferencesStore(
    (s) => s.serviceModeByRestaurant[restaurant.id]
  );
  const setServiceMode = usePreferencesStore((s) => s.setServiceMode);
  const savedTable = usePreferencesStore(
    (s) => s.selectedTableByRestaurant[restaurant.id] ?? ""
  );
  const setSelectedTable = usePreferencesStore((s) => s.setSelectedTable);
  const prefHydrated = usePreferencesStore((s) => s.hasHydrated);

  const [tableError, setTableError] = useState(false);
  const tableSelectorRef = useRef<HTMLDivElement | null>(null);

  const defaultMode = restaurant.enabledServiceModes[0] ?? "dine-in";
  const activeServiceMode =
    prefHydrated &&
    savedServiceMode &&
    restaurant.enabledServiceModes.includes(savedServiceMode)
      ? savedServiceMode
      : defaultMode;

  const chosenTable =
    (prefHydrated && savedTable.trim()) || tableContext.tableNumber || "";

  const base = `/menu/${restaurant.slug}`;
  const browseHref = buildMenuHref(`${base}/browse`, tableContext.tableNumber);

  const cartDishIds = new Set(items.map((i) => i.dishId));
  const recommendations = recommendedCandidates
    .filter((d) => d.isAvailable && !cartDishIds.has(d.id))
    .slice(0, 3);

  const subtotalMinor = items.reduce(
    (sum, item) => sum + item.unitTotalMinor * item.quantity,
    0
  );
  const taxMinor = calculateTaxMinor(
    subtotalMinor,
    restaurant.taxRateBasisPoints
  );
  const totalMinor = subtotalMinor + taxMinor;

  const handlePlaceOrder = () => {
    if (!restaurant.isOrderingEnabled || items.length === 0) return;

    if (activeServiceMode === "dine-in" && !chosenTable.trim()) {
      setTableError(true);
      tableSelectorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    const effectiveTable =
      activeServiceMode === "dine-in" ? chosenTable.trim() : null;

    const order = placeMockOrder({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantTagline: restaurant.tagline,
      tableNumber: effectiveTable,
      serviceMode: activeServiceMode,
      taxRateBasisPoints: restaurant.taxRateBasisPoints,
      taxLabel: restaurant.taxLabel,
    });

    if (order) {
      router.push(
        buildMenuHref(`${base}/confirmation`, effectiveTable, {
          token: String(order.tokenNumber),
        })
      );
    }
  };

  if (!cartHydrated) {
    return (
      <div className="px-4 md:px-6 pt-6 space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-[var(--qruchi-surface-secondary)]" />
        <div className="h-32 w-full animate-pulse rounded-[20px] bg-[var(--qruchi-surface-secondary)]" />
        <div className="h-32 w-full animate-pulse rounded-[20px] bg-[var(--qruchi-surface-secondary)]" />
      </div>
    );
  }

  return (
    <FadeUp className="px-4 md:px-6 pt-4 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <Link
            href={buildMenuHref(base, tableContext.tableNumber)}
            aria-label="Back to restaurant menu"
            className="md:hidden inline-flex h-11 w-11 -ml-2 items-center justify-center rounded-full text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-[26px] sm:text-[28px] font-bold leading-none text-[var(--qruchi-price)]">
              Your Cart
            </h1>
            <div
              aria-hidden="true"
              className="mt-1.5 h-[3px] w-8 rounded-full bg-[#FF9500]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <BlobButton
              variant="secondary"
              onClick={() => clearCart(restaurant.id)}
              className="inline-flex min-h-[38px] rounded-full px-3 text-xs font-semibold"
            >
              Clear
            </BlobButton>
          )}
        </div>
      </div>

      {!restaurant.isOrderingEnabled ? (
        <div className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-8 text-center shadow-[var(--qruchi-shadow)]">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-price)]">
            <ConciergeBell className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-[var(--qruchi-text-primary)]">
            Menu-Only Mode Active
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--qruchi-text-secondary)]">
            {restaurant.name} uses QRUCHI as a digital browse-only menu. Please share your selections with your server.
          </p>
          <BlobLink
            href={browseHref}
            className="mt-5 inline-flex min-h-[48px] rounded-[14px] px-6 text-sm font-bold"
          >
            Browse Menu
          </BlobLink>
        </div>
      ) : items.length === 0 ? (
        /* Empty Cart State */
        <div className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-8 sm:p-12 text-center shadow-[var(--qruchi-shadow)]">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-price)]">
            <ShoppingBag className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-[var(--qruchi-text-primary)]">
            Your cart is empty
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--qruchi-text-secondary)]">
            Explore {restaurant.name}&apos;s kitchen &amp; bakery menu to add dishes to your table order.
          </p>
          <BlobLink
            href={browseHref}
            className="mt-6 inline-flex min-h-[48px] rounded-[14px] px-6 text-sm font-bold"
          >
            <span>Browse Menu</span>
          </BlobLink>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Cart Items & Recommendations */}
          <div className="lg:col-span-7 space-y-4">
            {/* Service Mode & Customer Table Selector */}
            <div
              ref={tableSelectorRef}
              className={cn(
                "rounded-[20px] border bg-[var(--qruchi-surface-secondary)] px-4 py-3.5 space-y-3 transition-colors",
                tableError
                  ? "border-[#DC3545] ring-2 ring-[#DC3545]/25"
                  : "border-[var(--qruchi-border)]"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                    Service Mode
                  </p>
                  <p className="text-sm font-semibold text-[var(--qruchi-text-primary)]">
                    {activeServiceMode === "dine-in"
                      ? chosenTable
                        ? `Dine In • ${formatTableDisplay(chosenTable)}`
                        : "Dine In • Select your table"
                      : "Takeaway Pickup"}
                  </p>
                </div>
                <div className="inline-flex rounded-full bg-[var(--qruchi-card)] p-1 border border-[var(--qruchi-border)]">
                  {restaurant.enabledServiceModes.map((mode) => {
                    const selected = activeServiceMode === mode;
                    return (
                      <BlobButton
                        key={mode}
                        variant={selected ? "selected" : "secondary"}
                        onClick={() => {
                          setServiceMode(restaurant.id, mode);
                          setTableError(false);
                        }}
                        className="min-h-[36px] rounded-full px-3.5 text-xs font-semibold"
                      >
                        {mode === "dine-in" ? "Dine In" : "Takeaway"}
                      </BlobButton>
                    );
                  })}
                </div>
              </div>

              {/* Customer chooses table number while ordering in Dine In mode */}
              {activeServiceMode === "dine-in" && (
                <div className="border-t border-[var(--qruchi-border)]/70 pt-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dine-in-table-input"
                      className="flex items-center gap-1.5 text-xs font-bold text-[var(--qruchi-text-primary)]"
                    >
                      <Armchair
                        className="h-4 w-4 text-[var(--qruchi-price)]"
                        aria-hidden="true"
                      />
                      <span>Choose Table Number</span>
                    </label>
                    <input
                      id="dine-in-table-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={chosenTable}
                      onChange={(e) => {
                        setSelectedTable(restaurant.id, e.target.value);
                        setTableError(false);
                      }}
                      placeholder="Custom #"
                      aria-label="Enter custom table number"
                      className="h-9 w-24 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-2.5 text-center text-xs font-bold text-[var(--qruchi-text-primary)] placeholder:text-[var(--qruchi-text-secondary)]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TABLES.map((tbl) => {
                      const active = chosenTable.padStart(2, "0") === tbl && chosenTable !== "";
                      return (
                        <BlobButton
                          key={tbl}
                          variant={active ? "selected" : "secondary"}
                          onClick={() => {
                            setSelectedTable(restaurant.id, tbl);
                            setTableError(false);
                          }}
                          ariaPressed={active}
                          className="min-h-[36px] min-w-[44px] rounded-xl px-2.5 text-xs font-bold"
                        >
                          {tbl}
                        </BlobButton>
                      );
                    })}
                  </div>

                  {tableError && (
                    <p
                      role="alert"
                      className="text-xs font-semibold text-[#DC3545]"
                    >
                      Please select or enter your table number to place a Dine In order.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              {items.map((item) => {
                const lineTotalMinor = item.unitTotalMinor * item.quantity;
                const dishHref = buildMenuHref(
                  `${base}/dish/${item.dishId}`,
                  tableContext.tableNumber
                );

                return (
                  <article
                    key={item.cartItemId}
                    className="flex gap-3.5 rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-3.5 shadow-[var(--qruchi-shadow)]"
                  >
                    <Link
                      href={dishHref}
                      className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-[16px] bg-[var(--qruchi-surface-secondary)]"
                    >
                      <DishImage
                        src={item.dishImageUrl}
                        alt={item.dishName}
                        sizes="96px"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <DietaryBadge type={item.dietaryType} compact />
                            <Link
                              href={dishHref}
                              className="truncate text-[16px] font-bold text-[var(--qruchi-text-primary)] hover:underline"
                            >
                              {item.dishName}
                            </Link>
                          </div>

                          {item.selectedCustomisations.length > 0 && (
                            <ul className="mt-1 space-y-0.5 text-xs text-[var(--qruchi-text-secondary)]">
                              {item.selectedCustomisations.map((c) => (
                                <li key={c.groupId} className="truncate">
                                  <span className="font-semibold">
                                    {c.groupTitle}:
                                  </span>{" "}
                                  {c.selectedLabels.join(", ")}
                                </li>
                              ))}
                            </ul>
                          )}

                          {item.specialInstructions && (
                            <p className="mt-1 text-xs italic text-[var(--qruchi-text-secondary)]">
                              Note: &ldquo;{item.specialInstructions}&rdquo;
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeItem(restaurant.id, item.cartItemId)
                          }
                          aria-label={`Remove ${item.dishName} from cart`}
                          className="-mr-1.5 -mt-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)] hover:text-[#DC3545]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[17px] font-bold text-[var(--qruchi-price)]">
                          {formatMinorPrice(lineTotalMinor, restaurant.currency)}
                        </span>

                        <div className="inline-flex h-10 items-center rounded-full border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(restaurant.id, item.cartItemId, -1)
                            }
                            aria-label={`Decrease quantity of ${item.dishName}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-bold text-[var(--qruchi-text-primary)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(restaurant.id, item.cartItemId, 1)
                            }
                            aria-label={`Increase quantity of ${item.dishName}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Compact Recommended Items */}
            {recommendations.length > 0 && (
              <section aria-label="Pairs well with" className="pt-3">
                <div className="mb-2.5 flex items-center gap-1.5">
                  <Sparkles
                    className="h-4 w-4 text-[#FF9500]"
                    aria-hidden="true"
                  />
                  <h2 className="text-sm font-bold text-[var(--qruchi-price)]">
                    Complete Your Table
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {recommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex sm:flex-col items-center sm:items-stretch justify-between gap-2.5 rounded-[18px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-2.5 shadow-[var(--qruchi-shadow)]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--qruchi-surface-secondary)]">
                          <DishImage
                            src={rec.imageUrl}
                            alt={rec.name}
                            sizes="48px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[var(--qruchi-text-primary)]">
                            {rec.name}
                          </p>
                          <p className="text-xs font-bold text-[var(--qruchi-price)]">
                            {formatMinorPrice(
                              rec.priceMinor,
                              restaurant.currency
                            )}
                          </p>
                        </div>
                      </div>
                      <BlobButton
                        variant="secondary"
                        onClick={() =>
                          addItem({
                            restaurantId: restaurant.id,
                            dishId: rec.id,
                            dishName: rec.name,
                            dishImageUrl: rec.imageUrl,
                            basePriceMinor: rec.priceMinor,
                            quantity: 1,
                            selectedCustomisations: [],
                            dietaryType: rec.dietary.type,
                          })
                        }
                        className="inline-flex min-h-[36px] shrink-0 rounded-xl px-3 text-xs font-bold"
                        contentClassName="gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </BlobButton>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right: Order Summary Card */}
          <aside className="lg:col-span-5 rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)] lg:sticky lg:top-[88px]">
            <h2 className="text-lg font-bold text-[var(--qruchi-price)] mb-4">
              Bill Summary
            </h2>

            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-[var(--qruchi-text-secondary)]">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-[var(--qruchi-text-primary)]">
                  {formatMinorPrice(subtotalMinor, restaurant.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[var(--qruchi-text-secondary)]">
                <dt>{restaurant.taxLabel}</dt>
                <dd className="font-semibold text-[var(--qruchi-text-primary)]">
                  {formatMinorPrice(taxMinor, restaurant.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[var(--qruchi-text-secondary)]">
                <dt>Table / Service</dt>
                <dd className="font-semibold text-[var(--qruchi-text-primary)]">
                  {activeServiceMode === "dine-in"
                    ? chosenTable
                      ? formatTableDisplay(chosenTable)
                      : "Select table"
                    : "Takeaway"}
                </dd>
              </div>
              <div className="border-t border-[var(--qruchi-border)] pt-3 mt-3 flex items-center justify-between">
                <dt className="text-base font-bold text-[var(--qruchi-text-primary)]">
                  Total Payable
                </dt>
                <dd className="text-xl font-bold text-[var(--qruchi-price)]">
                  {formatMinorPrice(totalMinor, restaurant.currency)}
                </dd>
              </div>
            </dl>

            <motion.button
              type="button"
              onClick={handlePlaceOrder}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              className="blob-btn blob-btn--primary mt-5 w-full min-h-[50px] rounded-[14px] px-6 text-base font-bold shadow-sm"
            >
              <span className="blob-btn__content">
                Place Order • {formatMinorPrice(totalMinor, restaurant.currency)}
              </span>
              <BlobLayers />
            </motion.button>

            <p className="mt-3 text-center text-xs text-[var(--qruchi-text-secondary)]">
              Demo preview only — no real payment or kitchen submission occurs.
            </p>
          </aside>
        </div>
      )}
    </FadeUp>
  );
}
