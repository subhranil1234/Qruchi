"use client";

import { CheckCircle2, Info, Sparkles, Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CurrencyConfig, MockOrder } from "@/types";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { BlobButton, BlobLink } from "@/components/ui/BlobButton";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";

interface PaymentSuccessCardProps {
  order: MockOrder;
  currency: CurrencyConfig;
  displayToken: string;
  homeHref: string;
  onOpenReviewPrompt: () => void;
}

export function PaymentSuccessCard({
  order,
  currency,
  displayToken,
  homeHref,
  onOpenReviewPrompt,
}: PaymentSuccessCardProps) {
  const prefersReduced = useReducedMotion();

  const paidDateTime = new Date(
    order.paidAtIso ?? order.placedAtIso
  ).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const paymentRef =
    order.paymentReference ??
    `QRU-DEMO-UPI-${String(order.tokenNumber).padStart(3, "0")}`;

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Payment successful"
      className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-6 sm:p-8 text-center shadow-[var(--qruchi-shadow)] space-y-5"
    >
      <div className="flex flex-col items-center gap-2">
        <QruchiLogo size="sm" animated={false} />
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
          {order.restaurantName}
        </p>
      </div>

      {/* Animated Success Checkmark */}
      <motion.div
        initial={prefersReduced ? false : { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.06 }}
        className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--qruchi-surface-secondary)] text-[#218653] ring-4 ring-[#218653]/15"
      >
        <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
      </motion.div>

      <div>
        <span className="inline-block rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-1 text-xs font-bold text-[#218653]">
          Simulated Payment Completed
        </span>
        <h1 className="mt-2.5 text-2xl sm:text-[28px] font-bold text-[var(--qruchi-price)]">
          Payment successful!
        </h1>
        <p className="mt-1 text-3xl font-extrabold text-[var(--qruchi-text-primary)]">
          {formatMinorPrice(order.totalMinor, currency)}
        </p>
      </div>

      {/* Receipt Metadata */}
      <div className="rounded-2xl bg-[var(--qruchi-bg)] border border-[var(--qruchi-border)] p-4 text-left space-y-2 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--qruchi-text-secondary)]">Token Number</span>
          <span className="font-bold text-[var(--qruchi-price)]">
            #{displayToken}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--qruchi-text-secondary)]">Restaurant</span>
          <span className="font-semibold text-[var(--qruchi-text-primary)]">
            {order.restaurantName}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--qruchi-text-secondary)]">Service</span>
          <span className="font-semibold text-[var(--qruchi-text-primary)]">
            {order.serviceMode === "dine-in"
              ? `Dine In • ${formatTableDisplay(order.tableNumber)}`
              : "Takeaway"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--qruchi-text-secondary)]">
            Payment Reference
          </span>
          <span className="font-mono text-xs font-semibold text-[var(--qruchi-text-primary)]">
            {paymentRef}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--qruchi-text-secondary)]">
            Date &amp; Time
          </span>
          <span className="font-semibold text-[var(--qruchi-text-primary)]">
            {paidDateTime}
          </span>
        </div>
      </div>

      {/* Explicit Simulated Payment Disclaimer */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl border border-[#2563EB]/25 bg-[#2563EB]/10 p-3.5 text-left text-xs text-[var(--qruchi-text-primary)]"
      >
        <Info
          className="h-4 w-4 mt-0.5 shrink-0 text-[#2563EB]"
          aria-hidden="true"
        />
        <span>
          <strong>Simulated Payment:</strong> This payment state is a frontend
          demonstration. No real transaction or settlement occurred.
        </span>
      </div>

      {/* Post-dismissal Thank-You Message (Section 10) */}
      {order.reviewDismissed && (
        <div className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] p-4 text-center space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--qruchi-price)]">
            <Sparkles className="h-4 w-4 text-[#FF9500]" aria-hidden="true" />
            <span>Thank you for dining with {order.restaurantName}!</span>
          </p>
          <p className="text-xs text-[var(--qruchi-text-secondary)]">
            We hope you enjoyed your meal. You can return to the menu anytime.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        {!order.reviewDismissed && (
          <BlobButton
            variant="secondary"
            onClick={onOpenReviewPrompt}
            className="inline-flex min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
            contentClassName="gap-2"
          >
            <Star
              className="h-4 w-4 text-[#FF9500] fill-[#FF9500]"
              aria-hidden="true"
            />
            <span>Share Feedback</span>
          </BlobButton>
        )}

        <BlobLink
          href={homeHref}
          className="flex-1 inline-flex min-h-[48px] rounded-[14px] px-6 text-sm font-bold"
        >
          Continue Exploring Menu
        </BlobLink>
      </div>
    </motion.section>
  );
}
