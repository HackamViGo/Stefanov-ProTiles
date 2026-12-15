/**
 * @file scroll progress for a layer-reveal section.
 */
"use client";

import { useScroll, useTransform, type MotionValue } from "motion/react";
import type { RefObject } from "react";
import type { ServiceDetailReveal } from "@/contracts/services/serviceDetailBands";
import { useMatchMedia } from "@/ui/hooks/shared/useMatchMedia";

/** Same breakpoint as the two-column rules in `reveal.css`. */
const WIDE_QUERY = "(min-width: 900px)";

/**
 * Wide screens: the track is as tall as the text column. It starts below 260px
 * from the top, so the base photo is bare on load; it ends before the frame unpins.
 */
const WIDE_OFFSET: ["start 260px", "end 108%"] = ["start 260px", "end 108%"];

/** Narrow screens: the reveal runs over its own tall track. */
const NARROW_OFFSET: ["start start", "end end"] = ["start start", "end end"];

type ScrollRevealMotion = {
  /** Target scroll progress (0–1) for the reveal track. */
  progress: MotionValue<number>;
  /** Progress segment width for one layer or the final crossfade. */
  segmentSize: number;
};

/**
 * Binds scroll progress to a reveal track.
 *
 * @param trackRef - Element whose height defines scroll length.
 * @param reveal - Reveal whose layers, plus the final photo, share the timeline.
 * @returns Scroll progress and per-segment size for the reveal timeline.
 */
export function useScrollReveal(
  trackRef: RefObject<HTMLElement | null>,
  reveal: ServiceDetailReveal,
): ScrollRevealMotion {
  const wide = useMatchMedia(WIDE_QUERY, false);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: wide ? WIDE_OFFSET : NARROW_OFFSET,
  });

  // `motion` keeps the native scroll timeline of the first offset (the server
  // renders the narrow one). A derived value drops it, so the offset can change.
  const progress = useTransform(scrollYProgress, (value) => value);

  return {
    progress,
    // One segment per layer; the final photo owns the last one.
    segmentSize: 1 / (reveal.layers.length + 1),
  };
}
