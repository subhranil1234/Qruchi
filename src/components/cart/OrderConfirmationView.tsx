"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  ShoppingBag,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { useCartStore } from "@/stores/cart-store";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { BlobButton, BlobLink } from "@/components/ui/BlobButton";
import { QRUCHI_BRAND } from "@/config/brand";
import { formatMinorPrice } from "@/lib/currency";
import { buildMenuHref, formatTableDisplay } from "@/lib/menu-utils";
import {
  generateOrderSlipPngBlob,
  triggerBlobDownload,
} from "@/lib/slip-image";

type SlipDownloadStatus =
  | "countdown"
  | "generating"
  | "downloaded"
  | "failed";

export function OrderConfirmationView() {
  const prefersReduced = useReducedMotion();
  const searchParams = useSearchParams();
  const { restaurant, tableContext } = useRestaurantContext();

  const lastOrder = useCartStore(
    (s) => s.lastOrderByRestaurant[restaurant.id] ?? null
  );
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  const [countdown, setCountdown] = useState<number>(2);
  const [downloadStatus, setDownloadStatus] =
    useState<SlipDownloadStatus>("countdown");
  const hasTriggeredAutoDownload = useRef(false);

  const tokenFromUrl = searchParams.get("token");
  const base = `/menu/${restaurant.slug}`;
  const homeHref = buildMenuHref(base, tableContext.tableNumber);
  const browseHref = buildMenuHref(`${base}/browse`, tableContext.tableNumber);

  const downloadSlipImage = useCallback(async () => {
    if (!lastOrder) return;
    setDownloadStatus("generating");
    try {
      const blob = await generateOrderSlipPngBlob(lastOrder, restaurant.currency);
      const safeSlug = restaurant.slug.replace(/[^a-z0-9-]/gi, "-");
      const filename = `${safeSlug}-token-${lastOrder.tokenNumber}-${lastOrder.tokenDate}.png`;
      triggerBlobDownload(blob, filename);
      setDownloadStatus("downloaded");
    } catch {
      setDownloadStatus("failed");
    }
  }, [lastOrder, restaurant.currency, restaurant.slug]);

  // Show low-storage screenshot warning first (2s countdown), then auto-download once per token
  useEffect(() => {
    if (!hasHydrated || !lastOrder || hasTriggeredAutoDownload.current) return;

    const storageKey = `qruchi-slip-auto-${lastOrder.restaurantId}-${lastOrder.tokenDate}-${lastOrder.tokenNumber}`;
    let alreadyDownloaded = false;
    try {
      alreadyDownloaded = window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      // sessionStorage might be unavailable
    }

    hasTriggeredAutoDownload.current = true;

    if (alreadyDownloaded) {
      const doneTimer = window.setTimeout(
        () => setDownloadStatus("downloaded"),
        0
      );
      return () => window.clearTimeout(doneTimer);
    }

    const tickTimer = window.setTimeout(() => setCountdown(1), 900);
    const dlTimer = window.setTimeout(async () => {
      try {
        window.sessionStorage.setItem(storageKey, "1");
      } catch {
        // ignore storage restrictions
      }
      await downloadSlipImage();
    }, 1800);

    return () => {
      window.clearTimeout(tickTimer);
      window.clearTimeout(dlTimer);
    };
  }, [hasHydrated, lastOrder, downloadSlipImage]);

  if (!hasHydrated) {
    return (
      <div className="px-4 md:px-6 pt-10 max-w-xl mx-auto">
        <div className="h-64 animate-pulse rounded-[24px] bg-[var(--qruchi-surface-secondary)]" />
      </div>
    );
  }

  if (!lastOrder) {
    return (
      <div className="px-4 md:px-6 pt-10 max-w-lg mx-auto text-center">
        <div className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-8 shadow-[var(--qruchi-shadow)]">
          <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-price)]">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-[var(--qruchi-text-primary)]">
            No Recent Demo Order Found
          </h1>
          <p className="mt-2 text-sm text-[var(--qruchi-text-secondary)]">
            Add dishes to your cart and place a demonstration order to generate your daily token slip.
          </p>
          <BlobLink
            href={browseHref}
            className="mt-5 inline-flex min-h-[48px] rounded-[14px] px-6 text-sm font-bold"
          >
            Explore Menu
          </BlobLink>
        </div>
      </div>
    );
  }

  const displayToken = tokenFromUrl ?? String(lastOrder.tokenNumber);
  const formattedDate = new Date(lastOrder.placedAtIso).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  return (
    <div className="px-4 md:px-6 pt-6 pb-10 max-w-xl mx-auto space-y-5">
      <motion.section
        initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-6 sm:p-8 text-center shadow-[var(--qruchi-shadow)]"
      >
        {/* Top Branded Header */}
        <div className="flex flex-col items-center gap-2 mb-3">
          <QruchiLogo size="sm" animated={false} />
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
            {lastOrder.restaurantName}
          </p>
        </div>

        <motion.div
          initial={prefersReduced ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.08, type: "spring" }}
          className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--qruchi-surface-secondary)] text-[#218653]"
        >
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </motion.div>

        <h1 className="text-2xl sm:text-[28px] font-bold text-[var(--qruchi-price)]">
          Order Slip Generated
        </h1>

        {/* Daily Token Number Badge (Resets to 1 each day) */}
        <div className="mt-4 inline-flex flex-col items-center rounded-[20px] bg-[#FF9500] px-7 py-3 text-[#062D1C] shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-widest">
            Daily Token Number • {formattedDate}
          </span>
          <span className="text-3xl sm:text-4xl font-extrabold leading-tight">
            #{displayToken}
          </span>
        </div>

        {/* Low Storage Warning BEFORE Auto-Download */}
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#FF9500]/45 bg-[var(--qruchi-surface-accent)] p-3.5 text-left text-xs sm:text-sm text-[var(--qruchi-text-primary)]"
        >
          <AlertTriangle
            className="h-4 w-4 mt-0.5 shrink-0 text-[#D97706]"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold text-[var(--qruchi-badge-accent-text)]">
              Low Storage? Take a Screenshot for Safety
            </p>
            <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
              {downloadStatus === "countdown" &&
                `Your branded order slip image is auto-downloading in ${countdown}s. If your device has low storage, please take a screenshot of this slip for your order's safety.`}
              {downloadStatus === "generating" &&
                "Saving your branded order slip PNG to your device... Keep a screenshot if your storage is low."}
              {downloadStatus === "downloaded" &&
                "Your order slip image was automatically downloaded. If your device has low storage or you didn't see the file, please take a screenshot for your order's safety."}
              {downloadStatus === "failed" &&
                "Automatic image download could not complete (possibly due to low device storage or browser permissions). Please take a screenshot of this slip for your order's safety."}
            </p>
          </div>
        </div>

        {/* Honest Non-Transmission Notice */}
        <div
          role="note"
          className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#2563EB]/25 bg-[#2563EB]/10 p-3.5 text-left text-xs sm:text-sm text-[var(--qruchi-text-primary)]"
        >
          <Info
            className="h-4 w-4 mt-0.5 shrink-0 text-[#2563EB]"
            aria-hidden="true"
          />
          <span>
            <strong>Demonstration Only:</strong> This preview has{" "}
            <strong>not</strong> been transmitted to {lastOrder.restaurantName}&apos;s kitchen or a payment system. No real order has been placed.
          </span>
        </div>

        {/* Summary Details */}
        <div className="mt-5 rounded-2xl bg-[var(--qruchi-bg)] border border-[var(--qruchi-border)] p-4 text-left space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--qruchi-text-secondary)] border-b border-[var(--qruchi-border)] pb-2.5">
            <span>
              {lastOrder.restaurantName} • Token #{displayToken}
            </span>
            <span>
              {lastOrder.serviceMode === "dine-in"
                ? `Dine In • ${formatTableDisplay(lastOrder.tableNumber)}`
                : "Takeaway"}
            </span>
          </div>

          <ul className="space-y-2.5">
            {lastOrder.items.map((item) => (
              <li
                key={item.cartItemId}
                className="flex items-start justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--qruchi-text-primary)]">
                    {item.quantity} × {item.dishName}
                  </p>
                  {item.selectedCustomisations.length > 0 && (
                    <p className="text-xs text-[var(--qruchi-text-secondary)]">
                      {item.selectedCustomisations
                        .map((c) => c.selectedLabels.join(", "))
                        .join(" • ")}
                    </p>
                  )}
                </div>
                <span className="shrink-0 font-bold text-[var(--qruchi-price)]">
                  {formatMinorPrice(
                    item.unitTotalMinor * item.quantity,
                    restaurant.currency
                  )}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-[var(--qruchi-border)] pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-[var(--qruchi-text-secondary)]">
              <span>Subtotal</span>
              <span>
                {formatMinorPrice(lastOrder.subtotalMinor, restaurant.currency)}
              </span>
            </div>
            <div className="flex justify-between text-[var(--qruchi-text-secondary)]">
              <span>{lastOrder.taxLabel}</span>
              <span>
                {formatMinorPrice(lastOrder.taxMinor, restaurant.currency)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[var(--qruchi-text-primary)] pt-1">
              <span>Demo Total</span>
              <span className="text-[var(--qruchi-price)]">
                {formatMinorPrice(lastOrder.totalMinor, restaurant.currency)}
              </span>
            </div>
          </div>

          <p className="pt-2 border-t border-[var(--qruchi-border)]/70 text-center text-[11px] font-semibold text-[var(--qruchi-text-secondary)]">
            {QRUCHI_BRAND.poweredBy} • {QRUCHI_BRAND.philosophy}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <BlobButton
            variant="secondary"
            onClick={downloadSlipImage}
            className="inline-flex min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
            contentClassName="gap-2"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Slip Image</span>
          </BlobButton>

          <BlobLink
            href={homeHref}
            className="flex-1 inline-flex min-h-[48px] rounded-[14px] px-6 text-sm font-bold"
          >
            Continue Exploring Menu
          </BlobLink>
        </div>
      </motion.section>
    </div>
  );
}
