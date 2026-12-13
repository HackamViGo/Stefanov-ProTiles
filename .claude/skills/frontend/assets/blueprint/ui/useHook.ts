// Hook (client behavior) — Test: contracts types only; never imports src/logic (ARCHITECTURE.md).
// SOURCE: src/ui/hooks/services/useStairsScrollReveal.ts — motion useScroll binding.
"use client";
import { useScroll, type MotionValue } from "motion/react";
import type { RefObject } from "react";

const EXAMPLE_SEGMENT_COUNT = 8;

type EXAMPLE_ScrollMotion = {
  scrollYProgress: MotionValue<number>;
  segmentSize: number;
};

export function useEXAMPLEScrollReveal(
  trackRef: RefObject<HTMLElement | null>,
): EXAMPLE_ScrollMotion {
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  return { scrollYProgress, segmentSize: 1 / EXAMPLE_SEGMENT_COUNT };
}
