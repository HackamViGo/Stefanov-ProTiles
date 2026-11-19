/**
 * @file one-time drawer peek hint after load on mobile/tablet.
 */
"use client";

import { useEffect, useState } from "react";

const HINT_STORAGE_KEY = "site-mobile-nav-edge-hint";
const HINT_DELAY_MS = 1000;
const HINT_DURATION_MS = 900;

/**
 * Triggers a short open-close animation so users notice the edge drawer.
 *
 * @param enabled - True when mobile header layout is active.
 * @returns Whether the peek keyframe class should apply.
 */
export function useMobileNavPeekHint(enabled: boolean): boolean {
  const [peeking, setPeeking] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    if (typeof window === "undefined") return undefined;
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
      window.clearTimeout(delayTimer);
      if (peekTimer !== undefined) {
        window.clearTimeout(peekTimer);
      }
    };
  }, [enabled]);

  return enabled && peeking;
}
