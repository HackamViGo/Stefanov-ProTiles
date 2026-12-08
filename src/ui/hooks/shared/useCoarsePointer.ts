/**
 * @file coarse pointer media query for mobile contact actions (K2-4, K2-5).
 */
"use client";

import { useSyncExternalStore } from "react";

const COARSE_POINTER_MEDIA = "(pointer: coarse)";

function subscribeCoarsePointer(onChange: () => void): () => void {
  const media = window.matchMedia(COARSE_POINTER_MEDIA);
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

function getCoarsePointerSnapshot(): boolean {
  return window.matchMedia(COARSE_POINTER_MEDIA).matches;
}

/**
 * Reports whether the primary pointer is coarse (touch-first).
 *
 * @returns True on typical phones and tablets.
 */
export function useCoarsePointer(): boolean {
  return useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarsePointerSnapshot,
    () => false,
  );
}
