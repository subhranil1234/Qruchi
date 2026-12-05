"use client";

import { useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  Clock,
  Info,
  Loader2,
  QrCode,
  Smartphone,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { CurrencyConfig, MockOrder, PaymentStatus } from "@/types";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { BlobButton } from "@/components/ui/BlobButton";
import { OrderSummaryBox } from "@/components/cart/OrderSummaryBox";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";
import { cn } from "@/lib/cn";

interface PaymentQrSectionProps {
  order: MockOrder;
  currency: CurrencyConfig;
  displayToken: string;
}

const PAYMENT_STATUS_META: Record<
  Exclude<PaymentStatus, "paid">,
  {
    label: string;
    badgeClass: string;
    message: string;
  }
> = {
  awaiting_payment: {
    label: "Awaiting Payment",
    badgeClass:
      "bg-[var(--qruchi-surface-secondary)] text-[var(--qruchi-price)]",
    message:
      "Scan or review the demo placeholder QR below to complete your table payment once live payments are integrated.",
  },
  payment_processing: {
    label: "Payment Processing",
    badgeClass:
      "bg-[var(--qruchi-surface-accent)] text-[var(--qruchi-badge-accent-text)]",
    message: "Verifying payment confirmation with the payment partner...",
  },
  payment_failed: {
    label: "Payment Failed",
    badgeClass: "bg-[#DC3545]/12 text-[#DC3545]",
    message:
      "The simulated payment attempt did not succeed. No funds have been debited.",
  },
  payment_expired: {
    label: "Payment QR Expired",
    badgeClass: "bg-[#D97706]/15 text-[#D97706]",
    message:
      "This demonstration QR code has expired. A fresh QR is generated when a new payment session begins.",
  },
};

/**
 * Deterministic decorative non-scannable QR-style placeholder graphic.
 * Clearly labeled as non-payable so customers never mistake it for a real UPI code.
 */
function DemoQrPlaceholderGraphic({
  expired,
  processing,
}: {
  expired: boolean;
  processing: boolean;
}) {
  return (
    <div className="relative mx-auto flex h-48 w-48 sm:h-52 sm:w-52 items-center justify-center rounded-[20px] border border-[#E2E5DF] bg-white p-4 shadow-[0_2px_8px_rgba(6,45,28,0.06)]">
      <svg
        viewBox="0 0 120 120"
        aria-label="Demonstration payment QR placeholder (non-payable)"
        className={cn(
          "h-full w-full transition-opacity duration-200",
          (expired || processing) && "opacity-30"
        )}
      >
        {/* Top-left finder */}
        <rect x="6" y="6" width="32" height="32" rx="6" fill="#0B4D2E" />
        <rect x="12" y="12" width="20" height="20" rx="3" fill="#FFFFFF" />
        <rect x="17" y="17" width="10" height="10" rx="2" fill="#FF9500" />
        {/* Top-right finder */}
        <rect x="82" y="6" width="32" height="32" rx="6" fill="#0B4D2E" />
        <rect x="88" y="12" width="20" height="20" rx="3" fill="#FFFFFF" />
        <rect x="93" y="17" width="10" height="10" rx="2" fill="#FF9500" />
        {/* Bottom-left finder */}
        <rect x="6" y="82" width="32" height="32" rx="6" fill="#0B4D2E" />
        <rect x="12" y="88" width="20" height="20" rx="3" fill="#FFFFFF" />
        <rect x="17" y="93" width="10" height="10" rx="2" fill="#FF9500" />
        {/* Stylized non-scannable pattern */}
        <rect x="46" y="10" width="8" height="8" rx="1.5" fill="#18221C" />
        <rect x="62" y="10" width="8" height="8" rx="1.5" fill="#18221C" />
        <rect x="46" y="26" width="16" height="8" rx="1.5" fill="#0B4D2E" />
        <rect x="10" y="46" width="8" height="16" rx="1.5" fill="#18221C" />
        <rect x="26" y="54" width="16" height="8" rx="1.5" fill="#0B4D2E" />
        <rect x="50" y="48" width="20" height="20" rx="4" fill="#FF9500" />
        <rect x="55" y="53" width="10" height="10" rx="2" fill="#FFFFFF" />
        <rect x="82" y="46" width="14" height="8" rx="1.5" fill="#18221C" />
        <rect x="104" y="46" width="8" height="22" rx="1.5" fill="#0B4D2E" />
        <rect x="80" y="62" width="16" height="8" rx="1.5" fill="#18221C" />
        <rect x="46" y="82" width="12" height="8" rx="1.5" fill="#18221C" />
        <rect x="66" y="82" width="10" height="16" rx="1.5" fill="#0B4D2E" />
        <rect x="86" y="82" width="24" height="8" rx="1.5" fill="#18221C" />
        <rect x="46" y="100" width="22" height="10" rx="1.5" fill="#0B4D2E" />
        <rect x="80" y="98" width="14" height="12" rx="1.5" fill="#FF9500" />
        <rect x="100" y="98" width="12" height="12" rx="1.5" fill="#18221C" />
      </svg>

      {processing && (
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[20px] bg-white/80 p-3 text-center">
          <Loader2
            className="h-8 w-8 animate-spin text-[#0B4D2E]"
            aria-hidden="true"
          />
          <span className="mt-2 text-xs font-bold text-[#062D1C]">
            Processing...
          </span>
        </div>
      )}

      {expired && (
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[20px] bg-white/85 p-3 text-center">
          <Clock className="h-8 w-8 text-[#D97706]" aria-hidden="true" />
          <span className="mt-1.5 text-xs font-bold text-[#18221C]">
            QR Expired
          </span>
        </div>
      )}
    </div>
  );
}

export function PaymentQrSection({
  order,
  currency,
  displayToken,
}: PaymentQrSectionProps) {
  const prefersReduced = useReducedMotion();
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [upiDemoNotice, setUpiDemoNotice] = useState(false);

  const paymentStatus: Exclude<PaymentStatus, "paid"> =
    order.paymentStatus && order.paymentStatus !== "paid"
      ? order.paymentStatus
      : "awaiting_payment";

  const statusMeta = PAYMENT_STATUS_META[paymentStatus];
  const isExpired = paymentStatus === "payment_expired";
  const isProcessing = paymentStatus === "payment_processing";
  const isFailed = paymentStatus === "payment_failed";

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Payment QR"
      className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 sm:p-7 shadow-[var(--qruchi-shadow)] space-y-5 text-center"
    >
      {/* Header Branding & Amount */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          <QruchiLogo size="sm" animated={false} />
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
          {order.restaurantName} • Token #{displayToken} •{" "}
          {order.serviceMode === "dine-in"
            ? formatTableDisplay(order.tableNumber)
            : "Takeaway"}
        </p>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
            statusMeta.badgeClass
          )}
        >
          {isProcessing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : isFailed || isExpired ? (
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{statusMeta.label}</span>
        </span>
      </div>

      {/* Total Payable */}
      <div className="rounded-2xl bg-[var(--qruchi-surface-secondary)] px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
          Total Payable Amount
        </p>
        <p className="mt-0.5 text-3xl font-extrabold text-[var(--qruchi-price)]">
          {formatMinorPrice(order.totalMinor, currency)}
        </p>
      </div>

      {/* Clean White QR Container */}
      <div className="space-y-3">
        <DemoQrPlaceholderGraphic
          expired={isExpired}
          processing={isProcessing}
        />

        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
            Demo Placeholder QR — Non-Payable
          </p>
          <p className="text-xs text-[var(--qruchi-text-secondary)]">
            Payment Ref:{" "}
            <span className="font-mono font-semibold text-[var(--qruchi-text-primary)]">
              {order.paymentReference ??
                `QRU-DEMO-UPI-${String(order.tokenNumber).padStart(3, "0")}`}
            </span>
          </p>
        </div>
      </div>

      {/* Status Notice */}
      <p
        className={cn(
          "rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium",
          isFailed
            ? "bg-[#DC3545]/10 text-[#DC3545] border border-[#DC3545]/25"
            : isExpired
              ? "bg-[#D97706]/10 text-[#B45309] dark:text-[#FBBF24] border border-[#D97706]/25"
              : "bg-[var(--qruchi-bg)] text-[var(--qruchi-text-secondary)] border border-[var(--qruchi-border)]"
        )}
      >
        {statusMeta.message}
      </p>

      {/* Future Pay using UPI Button (Non-functional demo placeholder) */}
      <div className="space-y-2.5">
        <BlobButton
          disabled={isExpired || isProcessing}
          onClick={() => setUpiDemoNotice(true)}
          className="w-full min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
          contentClassName="gap-2"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>Pay using UPI (Future Integration)</span>
        </BlobButton>

        <AnimatePresence>
          {upiDemoNotice && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              role="note"
              className="flex items-start gap-2 rounded-xl border border-[#2563EB]/25 bg-[#2563EB]/10 p-3 text-left text-xs text-[var(--qruchi-text-primary)]"
            >
              <Info
                className="h-4 w-4 mt-0.5 shrink-0 text-[#2563EB]"
                aria-hidden="true"
              />
              <span>
                <strong>Demo Placeholder:</strong> No real UPI app or payment
                gateway is connected yet. Payment confirmation is simulated via
                the backend once integrated.
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Expandable Order Summary */}
      <div className="border-t border-[var(--qruchi-border)] pt-3 text-left">
        <button
          type="button"
          onClick={() => setSummaryOpen((prev) => !prev)}
          aria-expanded={summaryOpen}
          className="flex w-full min-h-[44px] items-center justify-between rounded-xl px-2 text-sm font-bold text-[var(--qruchi-price)] hover:bg-[var(--qruchi-surface-secondary)]/60 transition-colors"
        >
          <span>
            {summaryOpen ? "Hide Order Summary" : "View Order Summary"} (
            {order.items.reduce((sum, i) => sum + i.quantity, 0)} items)
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              summaryOpen && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {summaryOpen && (
            <motion.div
              initial={prefersReduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden pt-3"
            >
              <OrderSummaryBox
                order={order}
                currency={currency}
                displayToken={displayToken}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
