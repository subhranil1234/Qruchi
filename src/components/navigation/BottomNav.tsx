"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Heart, Info } from "lucide-react";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { EMPTY_CART_ITEMS, useCartStore } from "@/stores/cart-store";
import { EMPTY_FAVOURITE_IDS, useFavouritesStore } from "@/stores/favourites-store";
import { buildMenuHref } from "@/lib/menu-utils";
import { cn } from "@/lib/cn";

export function BottomNav() {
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
  const isHomeOrBrowse =
    pathname === base ||
    pathname.startsWith(`${base}/browse`) ||
    pathname.startsWith(`${base}/dish`);
  const isCart = pathname.startsWith(`${base}/cart`);
  const isFavourites = pathname.startsWith(`${base}/favourites`);
  const isAbout = pathname.startsWith(`${base}/about`);

  const navItems = [
    {
      key: "menu",
      label: "Menu",
      href: buildMenuHref(base, tableContext.tableNumber),
      icon: Home,
      active: isHomeOrBrowse,
      badgeCount: 0,
      badgeAccent: false,
    },
    {
      key: "cart",
      label: "Cart",
      href: buildMenuHref(`${base}/cart`, tableContext.tableNumber),
      icon: ShoppingBag,
      active: isCart,
      badgeCount: totalCartQty,
      badgeAccent: true,
    },
    {
      key: "favourites",
      label: "Favourites",
      href: buildMenuHref(`${base}/favourites`, tableContext.tableNumber),
      icon: Heart,
      active: isFavourites,
      badgeCount: totalFavs,
      badgeAccent: false,
    },
    {
      key: "about",
      label: "About",
      href: buildMenuHref(`${base}/about`, tableContext.tableNumber),
      icon: Info,
      active: isAbout,
      badgeCount: 0,
      badgeAccent: false,
    },
  ];

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[var(--qruchi-border)] bg-[var(--qruchi-nav)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "relative flex min-h-[44px] min-w-[68px] flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-semibold transition-all duration-200",
                item.active
                  ? "bg-[var(--qruchi-primary)] text-white shadow-sm"
                  : "text-[var(--qruchi-text-secondary)] hover:text-[var(--qruchi-text-primary)]"
              )}
            >
              <span className="relative inline-flex items-center justify-center">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {item.badgeCount > 0 && item.badgeAccent && (
                  <span
                    className="absolute -right-2.5 -top-1.5 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#FF9500] px-1 text-[10px] font-bold text-[#18221C] shadow-xs"
                    aria-label={`${item.badgeCount} items in cart`}
                  >
                    {item.badgeCount > 99 ? "99+" : item.badgeCount}
                  </span>
                )}
                {item.badgeCount > 0 && !item.badgeAccent && !item.active && (
                  <span
                    className="absolute -right-2 -top-1 inline-flex h-2 w-2 rounded-full bg-[#FF9500]"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
