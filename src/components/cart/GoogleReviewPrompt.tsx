"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Info, Star, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Restaurant } from "@/types";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { BlobButton } from "@/components/ui/BlobButton";

interface GoogleReviewPromptProps {
  open: boolean;
  restaurant: Restaurant;
  onDismiss: () => void;
}

export function GoogleReviewPrompt({
  open,
  restaurant,
  onDismiss,
}: GoogleReviewPromptProps) {
  const prefersReduced = useReducedMotion();
  const [noUrlDemoNotice, setNoUrlDemoNotice] = useState(false);

  const handleClose = () => {
    setNoUrlDemoNotice(false);
    onDismiss();
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNoUrlDemoNotice(false);
        onDismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onDismiss]);

  const handleReviewClick = () => {
    if (restaurant.googleReviewUrl) {
      window.open(
        restaurant.googleReviewUrl,
        "_blank",
        "noopener,noreferrer"
      );
      handleClose();
      return;
    }
    setNoUrlDemoNotice(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-review-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Mobile Bottom Sheet / Desktop Centred Modal */}
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { y: 40, opacity: 0, scale: 0.97 }
            }
            animate={
              prefersReduced ? { opacity: 1 } : { y: 0, opacity: 1, scale: 1 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { y: 40, opacity: 0, scale: 0.97 }
            }
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="relative z-10 w-full max-w-md rounded-t-[24px] md:rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] shadow-xl overflow-hidden"
          >
            {/* Mobile Drag Handle */}
            <div className="flex justify-center pt-3 pb-1 md:hidden">
              <span className="h-1 w-10 rounded-full bg-[var(--qruchi-border)]" />
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close review prompt"
              className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--qruchi-text-secondary)] hover:bg-[var(--qruchi-surface-secondary)]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="px-6 pt-5 pb-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center space-y-4">
              {/* Restaurant Branding */}
              <div className="flex flex-col items-center gap-1.5">
                <QruchiLogo size="sm" animated={false} />
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                  {restaurant.name}
                </p>
              </div>

              {/* Decorative Five-Star Illustration */}
              <div
                aria-hidden="true"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--qruchi-surface-accent)] px-4 py-2"
              >
                {[0, 1, 2, 3, 4].map((idx) => (
                  <motion.div
                    key={idx}
                    initial={prefersReduced ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.08 + idx * 0.05, duration: 0.22 }}
                  >
                    <Star className="h-6 w-6 fill-[#FF9500] text-[#FF9500]" />
                  </motion.div>
                ))}
              </div>

              <div>
                <h2
                  id="google-review-title"
                  className="font-display text-2xl font-bold text-[var(--qruchi-price)]"
                >
                  Loved your experience?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--qruchi-text-secondary)]">
                  Your honest feedback helps {restaurant.name} grow and helps
                  other guests discover great dishes.
                </p>
              </div>

              {/* Google Branding Chip */}
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--qruchi-text-primary)]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Google Reviews</span>
              </div>

              {/* Demo Message when no review URL is configured */}
              <AnimatePresence>
                {noUrlDemoNotice && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    role="note"
                    className="flex items-start gap-2 rounded-2xl border border-[#2563EB]/25 bg-[#2563EB]/10 p-3 text-left text-xs text-[var(--qruchi-text-primary)]"
                  >
                    <Info
                      className="h-4 w-4 mt-0.5 shrink-0 text-[#2563EB]"
                      aria-hidden="true"
                    />
                    <span>
                      <strong>Demonstration Mode:</strong> No Google Review URL
                      is configured for {restaurant.name} yet. In production,
                      this opens the restaurant&apos;s verified Google review
                      link.
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Buttons */}
              <div className="flex flex-col gap-2.5 pt-1">
                <BlobButton
                  onClick={handleReviewClick}
                  className="w-full min-h-[48px] rounded-[14px] px-5 text-sm font-bold"
                  contentClassName="gap-2"
                >
                  <span>Review on Google</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </BlobButton>

                <BlobButton
                  variant="secondary"
                  onClick={handleClose}
                  className="w-full min-h-[46px] rounded-[14px] px-5 text-sm font-semibold"
                >
                  Maybe Later
                </BlobButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
