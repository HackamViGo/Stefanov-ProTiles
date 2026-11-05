/**
 * @file DESIGN-SYSTEM.md — re-applies stored theme after App Router navigations.
 */
"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { applyThemeChoice, readThemeChoice } from "./useThemeChoice";

/**
 * Keeps documentElement data-theme aligned with localStorage after soft navigations.
 */
export function useThemeDocumentSync(): void {
  const pathname = usePathname();
  useLayoutEffect(() => {
    applyThemeChoice(readThemeChoice());
  }, [pathname]);
}
