/**
 * @file subscribe to a CSS media query from client components.
 */
"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Mirrors `window.matchMedia(query).matches` with a server default.
 *
 * @param query - Media query string.
 * @param serverMatches - Value on the server and before hydration.
 * @returns Whether the query matches the viewport.
 */
export function useMatchMedia(query: string, serverMatches: boolean): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => {
        media.removeEventListener("change", onChange);
      };
    },
    [query],
  );

  const readMatches = useCallback(() => {
    return window.matchMedia(query).matches;
  }, [query]);

  return useSyncExternalStore(subscribe, readMatches, () => serverMatches);
}
