"use client";

import { Armchair } from "lucide-react";
import { formatTableDisplay } from "@/lib/menu-utils";
import { cn } from "@/lib/cn";

interface TableBadgeProps {
  tableNumber: string | null;
  className?: string;
}

export function TableBadge({ tableNumber, className }: TableBadgeProps) {
  const label = formatTableDisplay(tableNumber);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--qruchi-text-primary)] border border-[var(--qruchi-border)]/60",
        className
      )}
      aria-label={
        tableNumber ? `Detected table number ${tableNumber}` : "Menu browse mode"
      }
    >
      <Armchair
        className="h-3.5 w-3.5 text-[var(--qruchi-price)] shrink-0"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}
