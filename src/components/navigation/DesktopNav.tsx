"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Info, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { BlobLayers } from "@/components/ui/BlobButton";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { EMPTY_CART_ITEMS, useCartStore } from "@/stores/cart-store";
import { EMPTY_FAVOURITE_IDS, useFavouritesStore } from "@/stores/favourites-store";
import { buildMenuHref } from "@/lib/menu-utils";
import { cn } from "@/lib/cn";

export function DesktopNav() {
  const pathname = usePathname();
  const { restaurant, tableContext } = useRestaurantContext();

  const cartItems = useCartStore(
    (s) => s.itemsByRestaurant[restaurant.id] ?? EMPTY_CART_ITEMS
  );
  const cartHydrated = useCartStore((s) => s.hasHydrated);

  const favIds = useFavouritesStore(
    (s) => s.favouriteIdsByRestaurant[restaurant.id] ?? EMPTY_FAVOURITE_IDS
  );
  const favHydrated = useFavouritesStore((s) => s.hasHydrated);

  const totalCartQty = cartHydrated
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const totalFavs = favHydrated ? favIds.length : 0;

  const base = `/menu/${restaurant.slug}`;
  const links = [
    {
      label: "Home",
      href: buildMenuHref(base, tableContext.tableNumber),
      active: pathname === base,
      icon: UtensilsCrossed,
    },
    {
      label: "Browse Menu",
      href: buildMenuHref(`${base}/browse`, tableContext.tableNumber),
      active:
        pathname.startsWith(`${base}/browse`) ||
        pathname.startsWith(`${base}/dish`),
      icon: UtensilsCrossed,
    },
    {
      label: "Favourites",
      href: buildMenuHref(`${base}/favourites`, tableContext.tableNumber),
      active: pathname.startsWith(`${base}/favourites`),
      icon: Heart,
      count: totalFavs,
    },
    {
      label: "About",
      href: buildMenuHref(`${base}/about`, tableContext.tableNumber),
      active: pathname.startsWith(`${base}/about`),
      icon: Info,
    },
  ];

  return (
    <header className="hidden md:block sticky top-0 z-40 border-b border-[var(--qruchi-border)] bg-[var(--qruchi-nav)]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-3">
        <div className="flex items-center gap-4">
          <QruchiLogo
            showSubtitle
            size="md"
            href={buildMenuHref(base, tableContext.tableNumber)}
          />
          <span className="h-6 w-px bg-[var(--qruchi-border)]" aria-hidden="true" />
          <span className="text-sm font-semibold text-[var(--qruchi-text-primary)]">
            {restaurant.name}
          </span>
        </div>

        <nav aria-label="Desktop navigation" className="flex items-center gap-1.5">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                link.active
                  ? "bg-[var(--qruchi-primary)] text-white"
                  : "text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)] hover:text-[var(--qruchi-text-primary)]"
              )}
            >
              <span>{link.label}</span>
              {typeof link.count === "number" && link.count > 0 && (
                <span className="rounded-full bg-[var(--qruchi-surface-accent)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--qruchi-badge-accent-text)]">
                  {link.count}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href={buildMenuHref(`${base}/cart`, tableContext.tableNumber)}
            aria-label={`View cart (${totalCartQty} items)`}
            className={cn(
              "blob-btn blob-btn--primary relative inline-flex min-h-[42px] items-center gap-2 rounded-[14px] px-4 py-2 text-sm font-semibold"
            )}
          >
            <span className="blob-btn__content">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Cart</span>
              {totalCartQty > 0 && (
                <span className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-[#FF9500] px-1.5 text-xs font-bold text-[#18221C]">
                  {totalCartQty}
                </span>
              )}
            </span>
            <BlobLayers />
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
