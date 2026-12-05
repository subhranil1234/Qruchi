"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  ConciergeBell,
  Mail,
  MapPin,
  Phone,
  QrCode,
  Sparkles,
} from "lucide-react";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { QRUCHI_BRAND } from "@/config/brand";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { DishImage } from "@/components/ui/DishImage";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { buildMenuHref } from "@/lib/menu-utils";

export function AboutView() {
  const { restaurant, tableContext } = useRestaurantContext();
  const base = `/menu/${restaurant.slug}`;

  return (
    <FadeUp className="px-4 md:px-6 pt-4 pb-10 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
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
              About Venue
            </h1>
            <div
              aria-hidden="true"
              className="mt-1.5 h-[3px] w-8 rounded-full bg-[#FF9500]"
            />
          </div>
        </div>
      </div>

      {/* Venue Banner */}
      <section className="overflow-hidden rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] shadow-[var(--qruchi-shadow)]">
        <div className="relative h-48 sm:h-60 w-full">
          <DishImage
            src={restaurant.bannerImageUrl}
            fallbackSrc="/images/restaurants/mirosh-cafe-hero.jpg"
            alt={`${restaurant.name} interior`}
            sizes="(max-width: 768px) 100vw, 1152px"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#062D1C]/85 via-[#062D1C]/25 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {restaurant.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#FAF6EF]/90">
              {restaurant.tagline}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-[15px] leading-relaxed text-[var(--qruchi-text-primary)]">
            {restaurant.description}
          </p>
          <p className="text-sm leading-relaxed text-[var(--qruchi-text-secondary)]">
            {restaurant.story}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {restaurant.highlights.map((highlight) => (
              <span
                key={highlight}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--qruchi-price)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FF9500]" aria-hidden="true" />
                {highlight}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Opening Hours */}
        <section className="rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)]">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-5 w-5 text-[var(--qruchi-price)]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[var(--qruchi-text-primary)]">
              Opening Hours
            </h3>
          </div>
          <ul className="space-y-2 text-sm">
            {restaurant.openingHours.map((slot) => (
              <li
                key={slot.day}
                className="flex items-center justify-between gap-2 border-b border-[var(--qruchi-border)]/60 pb-2 last:border-none last:pb-0"
              >
                <span className="text-[var(--qruchi-text-secondary)]">
                  {slot.day}
                </span>
                <span
                  className={
                    slot.isClosed
                      ? "font-semibold text-[#DC3545]"
                      : "font-semibold text-[var(--qruchi-text-primary)]"
                  }
                >
                  {slot.hours}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Address & Contact (Clearly marked demo data) */}
        <section className="rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)] space-y-3">
          <div className="flex items-center gap-2">
            <ConciergeBell
              className="h-5 w-5 text-[#FF9500]"
              aria-hidden="true"
            />
            <h3 className="text-base font-bold text-[var(--qruchi-text-primary)]">
              Location &amp; Contact
            </h3>
          </div>

          <div className="space-y-2.5 text-sm text-[var(--qruchi-text-secondary)]">
            <p className="flex items-start gap-2.5">
              <MapPin
                className="h-4 w-4 mt-0.5 shrink-0 text-[var(--qruchi-price)]"
                aria-hidden="true"
              />
              <span>{restaurant.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone
                className="h-4 w-4 shrink-0 text-[var(--qruchi-price)]"
                aria-hidden="true"
              />
              <span>{restaurant.phone}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail
                className="h-4 w-4 shrink-0 text-[var(--qruchi-price)]"
                aria-hidden="true"
              />
              <span>{restaurant.email}</span>
            </p>
          </div>

          <div className="pt-2 border-t border-[var(--qruchi-border)]/70 flex flex-wrap gap-2">
            <span className="text-xs font-semibold text-[var(--qruchi-text-secondary)]">
              Available Services:
            </span>
            {restaurant.enabledServiceModes.map((mode) => (
              <span
                key={mode}
                className="rounded-full bg-[var(--qruchi-surface-secondary)] px-2.5 py-0.5 text-xs font-semibold text-[var(--qruchi-price)]"
              >
                {mode === "dine-in" ? "Dine In" : "Takeaway"}
              </span>
            ))}
          </div>
        </section>
      </div>

      {/* Appearance & QR Context Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)] space-y-3">
          <h3 className="text-base font-bold text-[var(--qruchi-text-primary)]">
            Display Theme
          </h3>
          <p className="text-xs text-[var(--qruchi-text-secondary)]">
            Switch between Heritage Cream light mode and Deep Forest dark mode.
          </p>
          <ThemeToggle variant="pill" className="w-full" />
        </section>

        <section className="rounded-[20px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)] space-y-3">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[var(--qruchi-price)]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[var(--qruchi-text-primary)]">
              QR Entry Context Simulation
            </h3>
          </div>
          <p className="text-xs text-[var(--qruchi-text-secondary)]">
            Test different table QR scans or multi-tenant restaurant modes.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/menu/abc-cafe"
              className="rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--qruchi-price)] hover:opacity-85"
            >
              ABC Café (Choose Table at Checkout)
            </Link>
            <Link
              href="/menu/abc-cafe?table=05"
              className="rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--qruchi-price)] hover:opacity-85"
            >
              ABC Café • Table 05 QR
            </Link>
            <Link
              href="/menu/shantiniketan-tea-house"
              className="rounded-full bg-[var(--qruchi-surface-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--qruchi-badge-accent-text)] hover:opacity-85"
            >
              Menu-Only Demo
            </Link>
          </div>
        </section>
      </div>

      {/* Powered by QRUCHI */}
      <footer className="pt-4 pb-2 flex flex-col items-center justify-center gap-2 text-center">
        <QruchiLogo size="sm" href={buildMenuHref(base, tableContext.tableNumber)} />
        <p className="text-xs font-semibold text-[var(--qruchi-text-secondary)]">
          {QRUCHI_BRAND.poweredBy} • {QRUCHI_BRAND.philosophy}
        </p>
      </footer>
    </FadeUp>
  );
}
