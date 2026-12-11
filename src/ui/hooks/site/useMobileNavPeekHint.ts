/**
 * @file one-time drawer peek hint after load on mobile/tablet (C13-6).
 */
"use client";

import { useEffect, useState } from "react";

const HINT_STORAGE_KEY = "site-mobile-nav-edge-hint";
const HINT_DELAY_MS = 5000;
// WHY: equals the `mobile-nav-drawer-peek` CSS animation duration in header.css.
const HINT_DURATION_MS = 1600;

/**
 * Triggers a short open-close animation so users notice the edge drawer.
 * Runs once per browser session; opening the drawer counts as having seen it.
 *
 * @param enabled - True when mobile header layout is active.
 * @param open - True while the drawer is open.
 * @returns Whether the peek keyframe class should apply.
 */
export function useMobileNavPeekHint(enabled: boolean, open: boolean): boolean {
  const [peeking, setPeeking] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    if (open) {
      window.sessionStorage.setItem(HINT_STORAGE_KEY, "1");
      return undefined;
    }
    if (window.sessionStorage.getItem(HINT_STORAGE_KEY) === "1")
      return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    let peekTimer: number | undefined;
    const delayTimer = window.setTimeout(() => {
      setPeeking(true);
      window.sessionStorage.setItem(HINT_STORAGE_KEY, "1");
      peekTimer = window.setTimeout(() => {
        setPeeking(false);
      }, HINT_DURATION_MS);
    }, HINT_DELAY_MS);

    return () => {
      // WHY: a peek cut short by opening the drawer must not resume on close.
      setPeeking(false);
      window.clearTimeout(delayTimer);
      if (peekTimer !== undefined) {
        window.clearTimeout(peekTimer);
      }
    };
  }, [enabled, open]);

  return enabled && !open && peeking;
}
