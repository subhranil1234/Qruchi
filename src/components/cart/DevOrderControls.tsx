"use client";

import { useState } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import type { MockOrder } from "@/types";
import { ENABLE_DEV_ORDER_CONTROLS } from "@/config/dev-controls";
import { useCartStore } from "@/stores/cart-store";
import { cn } from "@/lib/cn";

interface DevOrderControlsProps {
  restaurantId: string;
  order: MockOrder;
}

const REJECTION_REASONS = [
  "Kitchen at full capacity — please try again shortly.",
  "One or more dishes just sold out.",
  "Counter closing soon for dine-in service.",
];

export function DevOrderControls({
  restaurantId,
  order,
}: DevOrderControlsProps) {
  const [reasonIndex, setReasonIndex] = useState(0);

  const confirmMockOrder = useCartStore((s) => s.confirmMockOrder);
  const rejectMockOrder = useCartStore((s) => s.rejectMockOrder);
  const setMockPaymentStatus = useCartStore((s) => s.setMockPaymentStatus);
  const resetDemoOrderFlow = useCartStore((s) => s.resetDemoOrderFlow);

  if (!ENABLE_DEV_ORDER_CONTROLS) {
    return null;
  }

  const orderStatus = order.orderStatus ?? "pending_confirmation";
  const paymentStatus = order.paymentStatus ?? null;
  const isConfirmed = orderStatus === "confirmed";

  return (
    <aside
      aria-label="Development simulation controls"
      className="rounded-[20px] border-2 border-dashed border-[#D97706]/55 bg-[var(--qruchi-surface-accent)]/60 p-4 text-left space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical
            className="h-4 w-4 text-[#D97706]"
            aria-hidden="true"
          />
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--qruchi-badge-accent-text)]">
            Dev Simulator (Not Shown in Production)
          </span>
        </div>
        <span className="rounded-full bg-[var(--qruchi-card)] px-2.5 py-0.5 text-[11px] font-mono font-semibold text-[var(--qruchi-text-primary)]">
          {orderStatus}
          {paymentStatus ? ` / ${paymentStatus}` : ""}
        </span>
      </div>

      {/* Order Confirmation / Rejection Controls */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
          1. Restaurant Order Decision
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => confirmMockOrder(restaurantId)}
            className={cn(
              "min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
              orderStatus === "confirmed"
                ? "bg-[#218653] text-white"
                : "bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] border border-[var(--qruchi-border)] hover:bg-[#218653] hover:text-white"
            )}
          >
            Admin Confirms Order
          </button>

          <button
            type="button"
            onClick={() =>
              rejectMockOrder(restaurantId, REJECTION_REASONS[reasonIndex])
            }
            className={cn(
              "min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
              orderStatus === "rejected"
                ? "bg-[#DC3545] text-white"
                : "bg-[var(--qruchi-card)] text-[#DC3545] border border-[#DC3545]/40 hover:bg-[#DC3545] hover:text-white"
            )}
          >
            Admin Rejects Order
          </button>

          <select
            aria-label="Simulated rejection reason"
            value={reasonIndex}
            onChange={(e) => setReasonIndex(Number(e.target.value))}
            className="min-h-[36px] max-w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-2.5 text-xs text-[var(--qruchi-text-primary)]"
          >
            {REJECTION_REASONS.map((r, i) => (
              <option key={r} value={i}>
                Reason: {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Payment State Controls (only active once confirmed) */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
          2. Payment State Simulation (Requires Confirmed Order)
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { status: "payment_processing", label: "Payment Processing" },
              { status: "payment_successful", label: "Payment Successful" },
              { status: "payment_failed", label: "Payment Failed" },
              { status: "payment_expired", label: "Payment QR Expired" },
            ] as const
          ).map((btn) => {
            const targetState =
              btn.status === "payment_successful" ? "paid" : btn.status;
            const active = isConfirmed && paymentStatus === targetState;
            return (
              <button
                key={btn.status}
                type="button"
                disabled={!isConfirmed}
                onClick={() => setMockPaymentStatus(restaurantId, targetState)}
                className={cn(
                  "min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
                  active
                    ? "bg-[#0B4D2E] text-white"
                    : "bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] border border-[var(--qruchi-border)]",
                  !isConfirmed && "opacity-45 cursor-not-allowed"
                )}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Control */}
      <div className="pt-1 flex justify-end">
        <button
          type="button"
          onClick={() => resetDemoOrderFlow(restaurantId)}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3 text-xs font-semibold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Demonstration</span>
        </button>
      </div>
    </aside>
  );
}
