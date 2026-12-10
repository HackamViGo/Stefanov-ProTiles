/**
 * @file viewport breakpoint for contacts hand-off board layout (K4-4).
 */
"use client";

import { useMatchMedia } from "@/ui/hooks/shared/useMatchMedia";

/** Min viewport width (px) for side-by-side details, form and hand-off board. */
const CONTACTS_DESKTOP_MIN_WIDTH_PX = 960;

const CONTACTS_HANDOFF_MOBILE_QUERY = `(width < ${String(CONTACTS_DESKTOP_MIN_WIDTH_PX)}px)`;

/**
 * True when the hand-off board should stack above the form with a toggle.
 *
 * @returns Mobile hand-off layout; false on the server (desktop default).
 */
export function useContactsHandoffMobileLayout(): boolean {
  return useMatchMedia(CONTACTS_HANDOFF_MOBILE_QUERY, false);
}
