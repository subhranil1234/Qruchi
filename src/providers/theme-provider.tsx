"use client";

import { useEffect } from "react";
import { usePreferencesStore } from "@/stores/preferences-store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = usePreferencesStore((state) => state.theme);
  const hasHydrated = usePreferencesStore((state) => state.hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme, hasHydrated]);

  return <>{children}</>;
}
