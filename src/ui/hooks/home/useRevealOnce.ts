/**
 * @file plays a one-time reveal when an element first enters the screen (C14-9).
 */
"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { RefObject } from "react";

/** Time the reveal runs before the box becomes scrollable. */
const REVEAL_DURATION_MS = 2400;

/** Share of the element that must be visible to start. */
const REVEAL_THRESHOLD = 0.3;

/** Reveal phases; `idle` shows everything. */
export type RevealState = "idle" | "armed" | "in" | "done";

const REDUCED_MOTION_MEDIA = "(prefers-reduced-motion: reduce)";

function subscribeMotion(onChange: () => void): () => void {
  const media = window.matchMedia(REDUCED_MOTION_MEDIA);
  media.addEventListener("change", onChange);
  return () => {
    media.removeEventListener("change", onChange);
  };
}

function getMotionAllowed(): boolean {
  return !window.matchMedia(REDUCED_MOTION_MEDIA).matches;
}

/**
 * Runs idle, armed, in, done once per mount. Server render and reduced motion
 * stay `idle`.
 *
 * @typeParam T - Element type the ref is attached to.
 * @returns The element ref and the current phase.
 */
export function useRevealOnce<T extends Element>(): {
  ref: RefObject<T | null>;
  state: RevealState;
} {
  const ref = useRef<T | null>(null);
  const motionAllowed = useSyncExternalStore(
    subscribeMotion,
    getMotionAllowed,
    () => false,
  );
  const [phase, setPhase] = useState<"armed" | "in" | "done">("armed");

  useEffect(() => {
    const element = ref.current;
    if (element === null || !motionAllowed) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setPhase("in");
        timer = setTimeout(() => {
          setPhase("done");
        }, REVEAL_DURATION_MS);
      },
      { threshold: REVEAL_THRESHOLD },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [motionAllowed]);

  return { ref, state: motionAllowed ? phase : "idle" };
}
