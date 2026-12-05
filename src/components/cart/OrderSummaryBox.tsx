"use client";

import type { CurrencyConfig, MockOrder } from "@/types";
import { QRUCHI_BRAND } from "@/config/brand";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";

interface OrderSummaryBoxProps {
  order: MockOrder;
  currency: CurrencyConfig;
  displayToken: string;
}

export function OrderSummaryBox({
  order,
  currency,
  displayToken,
}: OrderSummaryBoxProps) {
  const placedAtFormatted = new Date(order.placedAtIso).toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  return (
    <div className="rounded-2xl bg-[var(--qruchi-bg)] border border-[var(--qruchi-border)] p-4 text-left space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--qruchi-text-secondary)] border-b border-[var(--qruchi-border)] pb-2.5">
        <span>
          {order.restaurantName} • Token #{displayToken}
        </span>
        <span>
          {order.serviceMode === "dine-in"
            ? `Dine In • ${formatTableDisplay(order.tableNumber)}`
            : "Takeaway"}
        </span>
      </div>

      <p className="text-[11px] font-medium text-[var(--qruchi-text-secondary)]">
        Placed: {placedAtFormatted}
      </p>

      <ul className="space-y-2.5">
        {order.items.map((item) => (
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
              {item.specialInstructions && (
                <p className="text-xs italic text-[var(--qruchi-text-secondary)]">
                  Note: &ldquo;{item.specialInstructions}&rdquo;
                </p>
              )}
            </div>
            <span className="shrink-0 font-bold text-[var(--qruchi-price)]">
              {formatMinorPrice(item.unitTotalMinor * item.quantity, currency)}
            </span>
          </li>
        ))}
      </ul>

      <div className="border-t border-[var(--qruchi-border)] pt-3 space-y-1.5 text-xs">
        <div className="flex justify-between text-[var(--qruchi-text-secondary)]">
          <span>Subtotal</span>
          <span>{formatMinorPrice(order.subtotalMinor, currency)}</span>
        </div>
        <div className="flex justify-between text-[var(--qruchi-text-secondary)]">
          <span>{order.taxLabel}</span>
          <span>{formatMinorPrice(order.taxMinor, currency)}</span>
        </div>
        <div className="flex justify-between text-sm font-bold text-[var(--qruchi-text-primary)] pt-1">
          <span>Demo Total</span>
          <span className="text-[var(--qruchi-price)]">
            {formatMinorPrice(order.totalMinor, currency)}
          </span>
        </div>
      </div>

      <p className="pt-2 border-t border-[var(--qruchi-border)]/70 text-center text-[11px] font-semibold text-[var(--qruchi-text-secondary)]">
        {QRUCHI_BRAND.poweredBy} • {QRUCHI_BRAND.philosophy}
      </p>
    </div>
  );
}
