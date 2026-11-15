/**
 * @file matches desktop nav breakpoint in src/ui/CSS/site/header.css.
 */
"use client";

import { useSyncExternalStore } from "react";

/** Desktop navigation from 1024px. */
const MOBILE_HEADER_NAV_MEDIA = "(max-width: 1023px)";

function subscribeMobileHeaderNav(onChange: () => void): () => void {
  const media = window.matchMedia(MOBILE_HEADER_NAV_MEDIA);
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

function getMobileHeaderNavSnapshot(): boolean {
  return window.matchMedia(MOBILE_HEADER_NAV_MEDIA).matches;
}

/**
 * Reports whether the mobile header layout is active.
 *
 * @returns True below 1024px width.
 */
export function useMobileHeaderNav(): boolean {
  return useSyncExternalStore(
    subscribeMobileHeaderNav,
    getMobileHeaderNavSnapshot,
    () => false,
  );
}
