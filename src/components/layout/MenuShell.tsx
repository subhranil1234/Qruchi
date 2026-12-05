"use client";

import type { ReactNode } from "react";
import { BottomNav } from "@/components/navigation/BottomNav";
import { DesktopNav } from "@/components/navigation/DesktopNav";
import { cn } from "@/lib/cn";

export function MenuShell({
  children,
  hideBottomNav = false,
  className,
}: {
  children: ReactNode;
  hideBottomNav?: boolean;
  className?: string;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--qruchi-bg)] text-[var(--qruchi-text-primary)]">
      <DesktopNav />
      <main
        className={cn(
          "flex-1 w-full mx-auto max-w-6xl",
          hideBottomNav ? "pb-6" : "pb-24 md:pb-12",
          className
        )}
      >
        {children}
      </main>
      {!hideBottomNav && <BottomNav />}
    </div>
  );
}
