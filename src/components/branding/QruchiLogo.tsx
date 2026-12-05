"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { QRUCHI_BRAND } from "@/config/brand";
import { cn } from "@/lib/cn";

interface QruchiLogoProps {
  className?: string;
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
  href?: string;
  onClick?: () => void;
  animated?: boolean;
}

export function QruchiLogo({
  className,
  showSubtitle = false,
  size = "md",
  href,
  onClick,
  animated = true,
}: QruchiLogoProps) {
  const prefersReduced = useReducedMotion();

  const heightClass =
    size === "sm"
      ? "h-10 sm:h-11"
      : size === "lg"
        ? "h-14"
        : "h-12 sm:h-13";

  const inner = (
    <motion.div
      animate={
        animated && !prefersReduced
          ? {
              y: [0, -2.5, 0],
              scale: [1, 1.025, 1],
            }
          : undefined
      }
      transition={
        animated && !prefersReduced
          ? {
              duration: 3.2,
              repeat: Infinity,
              ease: "easeInOut",
            }
          : undefined
      }
      whileHover={prefersReduced ? undefined : { scale: 1.04 }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <div className="rounded-xl bg-[#FAF6EF] px-2 py-0.5 shrink-0 shadow-2xs">
        <Image
          src={QRUCHI_BRAND.logoPath}
          alt="QRUCHI official logo"
          width={1024}
          height={682}
          priority
          className={cn(heightClass, "w-auto object-contain block")}
        />
      </div>
      {showSubtitle && (
        <div className="flex flex-col leading-tight">
          <span className="text-[11px] font-semibold tracking-wide uppercase text-[var(--qruchi-text-secondary)]">
            {QRUCHI_BRAND.subtitle}
          </span>
        </div>
      )}
    </motion.div>
  );

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label="QRUCHI — Go to Menu Home"
        className="inline-flex items-center rounded-xl focus-visible:outline-none"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}
