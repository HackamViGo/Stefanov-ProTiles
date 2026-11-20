/**
 * @file scroll progress for the stairs tile-reveal section.
 */
"use client";

import { useScroll, type MotionValue } from "motion/react";
import type { RefObject } from "react";

const REVEAL_SEGMENT_COUNT = 8;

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
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  return {
    scrollYProgress,
    segmentSize: 1 / REVEAL_SEGMENT_COUNT,
  };
}
