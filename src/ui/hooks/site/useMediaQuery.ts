/**
 * @file client-side {@link https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia | matchMedia} subscription for layout breakpoints.
 */
"use client";

import { useSyncExternalStore } from "react";

/**
 * Subscribes to viewport changes for a CSS media query.
 *
 * @param query - Standard media query string.
 * @param onStoreChange - Notifies React when `matches` may have changed.
 * @returns Unsubscribe function.
 */
export function subscribeMediaQuery(
  query: string,
  onStoreChange: () => void,
): () => void {
  const media = window.matchMedia(query);
  media.addEventListener("change", onStoreChange);
  return () => {
    media.removeEventListener("change", onStoreChange);
  };
}

/**
 * Reads whether `query` matches the current viewport.
 *
 * @param query - Standard media query string.
 * @returns `matchMedia(query).matches`.
 */
export function getMediaQuerySnapshot(query: string): boolean {
  return window.matchMedia(query).matches;
}

/**
 * SSR snapshot: no viewport, treat as non-matching.
 *
 * @returns Always `false`.
 */
export function getMediaQueryServerSnapshot(): boolean {
  return false;
}

/**
 * Tracks a CSS media query from the client; returns `false` during SSR.
 *
 * @param query - Standard media query string (e.g. `(min-width: 1024px)`).
 * @returns Whether the query currently matches.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => subscribeMediaQuery(query, onStoreChange),
    () => getMediaQuerySnapshot(query),
    getMediaQueryServerSnapshot,
  );
}
