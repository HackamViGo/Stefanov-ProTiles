/**
 * @file scroll progress for the stairs tile-reveal section.
 */
"use client";

import { useScroll, useTransform, type MotionValue } from "motion/react";
import type { RefObject } from "react";
import { useMatchMedia } from "@/ui/hooks/shared/useMatchMedia";

const REVEAL_SEGMENT_COUNT = 8;

/** Same breakpoint as the two-column rules in `stairs-reveal.css`. */
const WIDE_QUERY = "(min-width: 900px)";

/**
 * Wide screens: the track is as tall as the text column. It starts below 260px
 * from the top, so the stairs are bare on load; it ends before the frame unpins.
 */
const WIDE_OFFSET: ["start 260px", "end 108%"] = ["start 260px", "end 108%"];

/** Narrow screens: the reveal runs over its own tall track. */
const NARROW_OFFSET: ["start start", "end end"] = ["start start", "end end"];

type StairsScrollRevealMotion = {
  /** Target scroll progress (0–1) for the reveal track. */
  scrollYProgress: MotionValue<number>;
  /** Progress segment width for one step or the final crossfade. */
  segmentSize: number;
};

/**
 * Binds scroll progress to the stairs reveal track.
 *
 * @param trackRef - Element whose height defines scroll length.
 * @returns Scroll progress and per-segment size for the reveal timeline.
 */
export function useStairsScrollReveal(
  trackRef: RefObject<HTMLElement | null>,
): StairsScrollRevealMotion {
  const wide = useMatchMedia(WIDE_QUERY, false);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: wide ? WIDE_OFFSET : NARROW_OFFSET,
  });

  // `motion` keeps the native scroll timeline of the first offset (the server
  // renders the narrow one). A derived value drops it, so the offset can change.
  const progress = useTransform(scrollYProgress, (value) => value);

  return {
    scrollYProgress: progress,
    segmentSize: 1 / REVEAL_SEGMENT_COUNT,
  };
}
