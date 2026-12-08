/**
 * @file viewport breakpoint for final SummaryBoard group layout.
 */
"use client";

import { useSyncExternalStore } from "react";

/** Max viewport width (px) for mobile final summary accordions (SPEC C9.1-4). */
const SUMMARY_FINAL_MOBILE_MAX_WIDTH_PX = 1024;

const MOBILE_FINAL_GROUPS_QUERY = `(width < ${String(SUMMARY_FINAL_MOBILE_MAX_WIDTH_PX)}px)`;

/**
 * Pure breakpoint check matching {@link MOBILE_FINAL_GROUPS_QUERY}.
 *
 * @param viewportWidthPx - Viewport width in CSS pixels.
 * @returns True when final groups use mobile accordions.
 */
export function summaryFinalUsesMobileGroups(viewportWidthPx: number): boolean {
  return viewportWidthPx < SUMMARY_FINAL_MOBILE_MAX_WIDTH_PX;
}

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(MOBILE_FINAL_GROUPS_QUERY);
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

function readMobileFinalGroups(): boolean {
  return summaryFinalUsesMobileGroups(window.innerWidth);
}

/**
 * True when final summary groups should render as mobile accordions.
 *
 * @returns Mobile accordion mode; false on the server (desktop static default).
 */
export function useSummaryFinalMobileGroups(): boolean {
  return useSyncExternalStore(subscribe, readMobileFinalGroups, () => false);
}
