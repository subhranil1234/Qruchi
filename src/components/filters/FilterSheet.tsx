"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import type { FilterState, MenuCategory, MenuItem, SpiceLevel } from "@/types";
import { BlobButton } from "@/components/ui/BlobButton";
import {
  DEFAULT_FILTER_STATE,
  countActiveFilters,
  filterMenuItems,
} from "@/lib/menu-utils";

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (next: FilterState) => void;
  items: MenuItem[];
  categories: MenuCategory[];
  searchQuery?: string;
  categoryId?: string | null;
}

const PRICE_OPTIONS: { label: string; value: number | null }[] = [
  { label: "Any Price", value: null },
  { label: "Under ₹200", value: 20000 },
  { label: "Under ₹350", value: 35000 },
  { label: "Under ₹500", value: 50000 },
];

const SPICE_OPTIONS: { label: string; value: SpiceLevel | "all" }[] = [
  { label: "All", value: "all" },
  { label: "No Spice", value: "none" },
  { label: "Mild", value: "mild" },
  { label: "Medium", value: "medium" },
  { label: "Spicy", value: "spicy" },
];

export function FilterSheet(props: FilterSheetProps) {
  return (
    <AnimatePresence>
      {props.open && <FilterSheetDialog {...props} />}
    </AnimatePresence>
  );
}

function FilterSheetDialog({
  onClose,
  filters,
  onApply,
  items,
  categories,
  searchQuery = "",
  categoryId = null,
}: FilterSheetProps) {
  const prefersReduced = useReducedMotion();
  const [draft, setDraft] = useState<FilterState>(filters);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const previewCount = filterMenuItems(items, categories, {
    categoryId,
    searchQuery,
    filters: draft,
  }).length;

  const activeDraftCount = countActiveFilters(draft);

  const handleReset = () => {
    setDraft(DEFAULT_FILTER_STATE);
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-sheet-title"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      {/* Mobile Bottom Sheet / Desktop Modal */}
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { y: "100%", opacity: 0.8 }}
        animate={prefersReduced ? { opacity: 1 } : { y: 0, opacity: 1 }}
        exit={prefersReduced ? { opacity: 0 } : { y: "100%", opacity: 0.8 }}
        transition={{
          type: "spring",
          damping: 30,
          stiffness: 320,
        }}
        className="relative z-10 w-full max-w-lg max-h-[88vh] flex flex-col rounded-t-[24px] md:rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] shadow-xl overflow-hidden"
      >
        {/* Mobile Drag Handle */}
        <div className="flex justify-center pt-3 pb-1 md:hidden">
          <span className="h-1 w-10 rounded-full bg-[var(--qruchi-border)]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--qruchi-border)] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal
              className="h-5 w-5 text-[var(--qruchi-price)]"
              aria-hidden="true"
            />
            <h2
              id="filter-sheet-title"
              className="text-lg font-bold text-[var(--qruchi-text-primary)]"
            >
              Filter Menu
            </h2>
            {activeDraftCount > 0 && (
              <span className="rounded-full bg-[#FF9500] px-2 py-0.5 text-xs font-bold text-[#18221C]">
                {activeDraftCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filter sheet"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Dietary Preference */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
              Dietary Preference
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { label: "All Dishes", value: "all" },
                  { label: "Veg Only", value: "veg" },
                  { label: "Non-Veg", value: "non-veg" },
                ] as const
              ).map((opt) => {
                const selected = draft.dietary === opt.value;
                return (
                  <BlobButton
                    key={opt.value}
                    variant={selected ? "selected" : "secondary"}
                    onClick={() =>
                      setDraft((d) => ({ ...d, dietary: opt.value }))
                    }
                    ariaPressed={selected}
                    className="min-h-[44px] rounded-2xl px-3 py-2 text-sm font-semibold"
                  >
                    {opt.label}
                  </BlobButton>
                );
              })}
            </div>
          </div>

          {/* Highlights & Availability */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
              Highlights &amp; Availability
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                {
                  key: "bestsellersOnly" as const,
                  label: "Bestsellers",
                  active: draft.bestsellersOnly,
                },
                {
                  key: "chefsSpecialOnly" as const,
                  label: "Chef's Specials",
                  active: draft.chefsSpecialOnly,
                },
                {
                  key: "offersOnly" as const,
                  label: "Offers & Combos",
                  active: draft.offersOnly,
                },
                {
                  key: "availableOnly" as const,
                  label: "Available Now",
                  active: draft.availableOnly,
                },
              ].map((toggle) => (
                <BlobButton
                  key={toggle.key}
                  variant={toggle.active ? "selected" : "secondary"}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      [toggle.key]: !d[toggle.key],
                    }))
                  }
                  ariaPressed={toggle.active}
                  className="min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold"
                >
                  {toggle.label}
                </BlobButton>
              ))}
            </div>
          </div>

          {/* Price Ceiling */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
              Price Range
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRICE_OPTIONS.map((opt) => {
                const selected = draft.maxPriceMinor === opt.value;
                return (
                  <BlobButton
                    key={opt.label}
                    variant={selected ? "selected" : "secondary"}
                    onClick={() =>
                      setDraft((d) => ({ ...d, maxPriceMinor: opt.value }))
                    }
                    ariaPressed={selected}
                    className="min-h-[44px] rounded-2xl px-3 py-2 text-xs sm:text-sm font-semibold"
                  >
                    {opt.label}
                  </BlobButton>
                );
              })}
            </div>
          </div>

          {/* Spice Level */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
              Spice Level
            </h3>
            <div className="flex flex-wrap gap-2">
              {SPICE_OPTIONS.map((opt) => {
                const selected = draft.spiceLevel === opt.value;
                return (
                  <BlobButton
                    key={opt.value}
                    variant={selected ? "selected" : "secondary"}
                    onClick={() =>
                      setDraft((d) => ({ ...d, spiceLevel: opt.value }))
                    }
                    ariaPressed={selected}
                    className="min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold"
                  >
                    {opt.label}
                  </BlobButton>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 border-t border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <BlobButton
            variant="secondary"
            onClick={handleReset}
            className="inline-flex min-h-[48px] rounded-[14px] px-4 text-sm font-semibold"
            contentClassName="gap-1.5"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </BlobButton>
          <BlobButton
            onClick={handleApply}
            className="flex-1 min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
          >
            Show {previewCount} {previewCount === 1 ? "Dish" : "Dishes"}
          </BlobButton>
        </div>
      </motion.div>
    </div>
  );
}
