"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Info,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRestaurantContext } from "@/providers/restaurant-provider";
import { useCartStore } from "@/stores/cart-store";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { BlobButton, BlobLink } from "@/components/ui/BlobButton";
import { OrderSummaryBox } from "@/components/cart/OrderSummaryBox";
import { PaymentQrSection } from "@/components/cart/PaymentQrSection";
import { PaymentSuccessCard } from "@/components/cart/PaymentSuccessCard";
import { GoogleReviewPrompt } from "@/components/cart/GoogleReviewPrompt";
import { DevOrderControls } from "@/components/cart/DevOrderControls";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/MotionPrimitives";
import { buildMenuHref } from "@/lib/menu-utils";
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
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const searchParams = useSearchParams();
  const { restaurant, tableContext } = useRestaurantContext();

  const lastOrder = useCartStore(
    (s) => s.lastOrderByRestaurant[restaurant.id] ?? null
  );
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const recoverRejectedOrderToCart = useCartStore(
    (s) => s.recoverRejectedOrderToCart
  );
  const dismissReviewPrompt = useCartStore((s) => s.dismissReviewPrompt);

  const [countdown, setCountdown] = useState<number>(2);
  const [downloadStatus, setDownloadStatus] =
    useState<SlipDownloadStatus>("countdown");
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  const hasTriggeredAutoDownload = useRef(false);
  const hasAutoOpenedReviewForToken = useRef<string | null>(null);

  const tokenFromUrl = searchParams.get("token");
  const base = `/menu/${restaurant.slug}`;
  const homeHref = buildMenuHref(base, tableContext.tableNumber);
  const browseHref = buildMenuHref(`${base}/browse`, tableContext.tableNumber);
  const cartHref = buildMenuHref(`${base}/cart`, tableContext.tableNumber);

  const downloadSlipImage = useCallback(async () => {
    if (!lastOrder) return;
    setDownloadStatus("generating");
    try {
      const normalizedOrder = {
        ...lastOrder,
        tokenNumber: lastOrder.tokenNumber ?? 1,
        tokenDate:
          lastOrder.tokenDate ??
          new Date(lastOrder.placedAtIso).toISOString().slice(0, 10),
      };
      const blob = await generateOrderSlipPngBlob(
        normalizedOrder,
        restaurant.currency
      );
      const safeSlug = restaurant.slug.replace(/[^a-z0-9-]/gi, "-");
      const filename = `${safeSlug}-token-${normalizedOrder.tokenNumber}-${normalizedOrder.tokenDate}.png`;
      triggerBlobDownload(blob, filename);
      setDownloadStatus("downloaded");
    } catch {
      setDownloadStatus("failed");
    }
  }, [lastOrder, restaurant.currency, restaurant.slug]);

  // Low-storage screenshot warning countdown + one-time auto-download per token
  useEffect(() => {
    if (!hasHydrated || !lastOrder || hasTriggeredAutoDownload.current) return;

    const safeToken = lastOrder.tokenNumber ?? 1;
    const safeDate =
      lastOrder.tokenDate ??
      new Date(lastOrder.placedAtIso).toISOString().slice(0, 10);

    const storageKey = `qruchi-slip-auto-${lastOrder.restaurantId}-${safeDate}-${safeToken}`;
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

  // Automatically open Google Review Prompt when simulated payment becomes paid
  useEffect(() => {
    if (!hasHydrated || !lastOrder) return;
    const orderStatus = lastOrder.orderStatus ?? "pending_confirmation";
    const isPaid =
      orderStatus === "confirmed" && lastOrder.paymentStatus === "paid";

    if (!isPaid || lastOrder.reviewDismissed) {
      return;
    }

    const orderKey = `${lastOrder.restaurantId}-${lastOrder.tokenDate ?? ""}-${lastOrder.tokenNumber ?? 1}`;
    if (hasAutoOpenedReviewForToken.current === orderKey) {
      return;
    }
    hasAutoOpenedReviewForToken.current = orderKey;

    const timer = window.setTimeout(() => {
      setReviewModalOpen(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [hasHydrated, lastOrder]);

  const handleReturnToCart = () => {
    recoverRejectedOrderToCart(restaurant.id);
    router.push(cartHref);
  };

  const handleDismissReview = () => {
    setReviewModalOpen(false);
    dismissReviewPrompt(restaurant.id);
  };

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
            Add dishes to your cart and place a demonstration order to generate
            your daily token slip.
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

  const orderStatus = lastOrder.orderStatus ?? "pending_confirmation";
  const paymentStatus = lastOrder.paymentStatus ?? null;
  const displayToken =
    tokenFromUrl ?? String(lastOrder.tokenNumber ?? 1);
  const formattedDate = new Date(lastOrder.placedAtIso).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  return (
    <div className="px-4 md:px-6 pt-6 pb-12 max-w-xl mx-auto space-y-5">
      <AnimatePresence mode="wait">
        {/* ================= STATE 1: PENDING CONFIRMATION ================= */}
        {orderStatus === "pending_confirmation" && (
          <motion.section
            key="pending"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Order submitted — Awaiting confirmation"
            className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-6 sm:p-8 text-center shadow-[var(--qruchi-shadow)]"
          >
            {/* Branded Header */}
            <div className="flex flex-col items-center gap-2 mb-4">
              <QruchiLogo size="sm" animated={false} />
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                {lastOrder.restaurantName}
              </p>
            </div>

            {/* Animated Waiting Indicator with Soft Pulsing Saffron & Sage Rings */}
            <div className="relative mx-auto my-2 flex h-24 w-24 items-center justify-center">
              {!prefersReduced && (
                <>
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.32, 1], opacity: [0.45, 0.08, 0.45] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 rounded-full bg-[#FF9500]/25"
                  />
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [0.95, 1.18, 0.95], opacity: [0.65, 0.25, 0.65] }}
                    transition={{
                      duration: 2.6,
                      delay: 0.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-2 rounded-full bg-[var(--qruchi-surface-secondary)]"
                  />
                </>
              )}
              <div className="relative z-10 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--qruchi-surface-secondary)] border border-[var(--qruchi-border)] text-[var(--qruchi-price)] shadow-xs">
                <Clock className="h-8 w-8 text-[#FF9500]" aria-hidden="true" />
              </div>
            </div>

            <h1 className="mt-3 text-xl sm:text-[26px] font-bold leading-snug text-[var(--qruchi-price)]">
              Order submitted — Awaiting confirmation
            </h1>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--qruchi-text-secondary)]">
              Your order has been submitted. Please wait while the restaurant
              confirms it.
            </p>

            {/* Daily Token Number Badge */}
            <div className="mt-4 inline-flex flex-col items-center rounded-[20px] bg-[#FF9500] px-7 py-3 text-[#062D1C] shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-widest">
                Daily Token Number • {formattedDate}
              </span>
              <span className="text-3xl sm:text-4xl font-extrabold leading-tight">
                #{displayToken}
              </span>
            </div>

            <StaggerContainer className="mt-5 space-y-3">
              {/* Low Storage Warning BEFORE Auto-Download */}
              <StaggerItem>
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-[#FF9500]/45 bg-[var(--qruchi-surface-accent)] p-3.5 text-left text-xs sm:text-sm text-[var(--qruchi-text-primary)]"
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
              </StaggerItem>

              {/* Explicit Mock Non-Transmission Notice */}
              <StaggerItem>
                <div
                  role="note"
                  className="flex items-start gap-2.5 rounded-2xl border border-[#2563EB]/25 bg-[#2563EB]/10 p-3.5 text-left text-xs sm:text-sm text-[var(--qruchi-text-primary)]"
                >
                  <Info
                    className="h-4 w-4 mt-0.5 shrink-0 text-[#2563EB]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Demonstration Mode:</strong> This order is simulated
                    locally and has <strong>not</strong> actually been sent to{" "}
                    {lastOrder.restaurantName}.
                  </span>
                </div>
              </StaggerItem>

              {/* Order Summary Box */}
              <StaggerItem>
                <OrderSummaryBox
                  order={lastOrder}
                  currency={restaurant.currency}
                  displayToken={displayToken}
                />
              </StaggerItem>
            </StaggerContainer>

            {/* Actions (No payment controls while pending) */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <BlobButton
                variant="secondary"
                onClick={downloadSlipImage}
                className="inline-flex min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
                contentClassName="gap-2"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Order Slip</span>
              </BlobButton>

              <BlobLink
                href={homeHref}
                className="flex-1 inline-flex min-h-[48px] rounded-[14px] px-6 text-sm font-bold"
              >
                Continue Exploring Menu
              </BlobLink>
            </div>
          </motion.section>
        )}

        {/* ================= STATE 2: ORDER REJECTED ================= */}
        {orderStatus === "rejected" && (
          <motion.section
            key="rejected"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Order could not be accepted"
            className="rounded-[24px] border border-[#DC3545]/35 bg-[var(--qruchi-card)] p-6 sm:p-8 text-center shadow-[var(--qruchi-shadow)] space-y-4"
          >
            <div className="flex flex-col items-center gap-2">
              <QruchiLogo size="sm" animated={false} />
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                {lastOrder.restaurantName} • Token #{displayToken}
              </p>
            </div>

            {/* Animated Rejection Icon */}
            <motion.div
              initial={prefersReduced ? false : { scale: 0.65, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#DC3545]/12 text-[#DC3545]"
            >
              <XCircle className="h-9 w-9" aria-hidden="true" />
            </motion.div>

            <div>
              <h1 className="text-2xl sm:text-[26px] font-bold text-[#DC3545]">
                Order could not be accepted
              </h1>
              {lastOrder.rejectionReason && (
                <p className="mx-auto mt-2 max-w-md rounded-xl border border-[#DC3545]/25 bg-[#DC3545]/8 px-4 py-2.5 text-sm font-medium text-[var(--qruchi-text-primary)]">
                  Reason: {lastOrder.rejectionReason}
                </p>
              )}
            </div>

            {/* Explicit No-Payment-Collected Notice */}
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] p-3.5 text-left text-xs sm:text-sm text-[var(--qruchi-text-primary)]"
            >
              <Info
                className="h-4 w-4 mt-0.5 shrink-0 text-[var(--qruchi-price)]"
                aria-hidden="true"
              />
              <span>
                <strong>No payment has been collected.</strong> You can return
                your items to the cart to adjust your order or explore other
                dishes.
              </span>
            </div>

            <OrderSummaryBox
              order={lastOrder}
              currency={restaurant.currency}
              displayToken={displayToken}
            />

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <BlobButton
                onClick={handleReturnToCart}
                className="flex-1 inline-flex min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
                contentClassName="gap-2"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to Cart</span>
              </BlobButton>

              <BlobLink
                variant="secondary"
                href={homeHref}
                className="flex-1 inline-flex min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
              >
                Continue Exploring Menu
              </BlobLink>
            </div>
          </motion.section>
        )}

        {/* ================= STATE 3: ORDER CONFIRMED + PAYMENT / PAID ================= */}
        {orderStatus === "confirmed" && (
          <motion.div
            key="confirmed"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            {paymentStatus !== "paid" ? (
              <>
                {/* Confirmed Transition Banner */}
                <div className="rounded-[24px] border border-[#218653]/30 bg-[var(--qruchi-surface-secondary)] p-5 text-center shadow-[var(--qruchi-shadow)]">
                  <motion.div
                    initial={prefersReduced ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="mx-auto mb-2.5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#218653] text-white"
                  >
                    <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                  </motion.div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[var(--qruchi-price)]">
                    Your order has been confirmed!
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-[var(--qruchi-text-secondary)]">
                    Daily Token{" "}
                    <span className="font-bold text-[var(--qruchi-text-primary)]">
                      #{displayToken}
                    </span>{" "}
                    is confirmed by {lastOrder.restaurantName}. Complete payment
                    below.
                  </p>
                </div>

                {/* Automatically Revealed Payment QR Screen */}
                <PaymentQrSection
                  order={lastOrder}
                  currency={restaurant.currency}
                  displayToken={displayToken}
                />
              </>
            ) : (
              <PaymentSuccessCard
                order={lastOrder}
                currency={restaurant.currency}
                displayToken={displayToken}
                homeHref={homeHref}
                onOpenReviewPrompt={() => setReviewModalOpen(true)}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Development-Only Test Controls (Strictly gated outside production UI) */}
      <DevOrderControls restaurantId={restaurant.id} order={lastOrder} />

      {/* Google Review Invitation Bottom Sheet (Mobile) / Centred Modal (Desktop) */}
      <GoogleReviewPrompt
        open={reviewModalOpen}
        restaurant={restaurant}
        onDismiss={handleDismissReview}
      />
    </div>
  );
}
