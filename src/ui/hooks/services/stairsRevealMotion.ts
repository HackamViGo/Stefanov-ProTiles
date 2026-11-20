/**
 * @file motion value helpers for stairs reveal step layers.
 */
"use client";

import { useTransform, type MotionValue } from "motion/react";

/**
 * Maps scroll progress to opacity for one composited step layer.
 *
 * @param progress - Scroll progress for the reveal track.
 * @param index - Step index from bottom (0) to top (6).
 * @param segmentSize - One eighth of the scroll range.
 * @returns Opacity motion value for the step layer.
 */
export function useStairsRevealStepOpacity(
  progress: MotionValue<number>,
  index: number,
  segmentSize: number,
): MotionValue<number> {
  const start = index * segmentSize;
  const end = start + segmentSize;
  const peak = start + segmentSize * 0.75;
  return useTransform(progress, [start, peak, end], [0, 1, 1]);
}

/**
 * Maps scroll progress to vertical offset for a step reveal.
 *
 * @param progress - Scroll progress for the reveal track.
 * @param index - Step index from bottom (0) to top (6).
 * @param segmentSize - One eighth of the scroll range.
 * @returns Vertical offset motion value for the step layer.
 */
export function useStairsRevealStepOffsetY(
  progress: MotionValue<number>,
  index: number,
  segmentSize: number,
): MotionValue<number> {
  const start = index * segmentSize;
  const end = start + segmentSize;
  return useTransform(progress, [start, end], [-40, 0]);
}

/**
 * Maps scroll progress to the final photo crossfade opacity.
 *
 * @param progress - Scroll progress for the reveal track.
 * @param stepCount - Number of tiled steps before the final frame.
 * @param segmentSize - One eighth of the scroll range.
 * @returns Opacity motion value for the final crossfade.
 */
export function useStairsRevealFinalOpacity(
  progress: MotionValue<number>,
  stepCount: number,
  segmentSize: number,
): MotionValue<number> {
  const start = stepCount * segmentSize;
  const end = start + segmentSize;
  return useTransform(progress, [start, end], [0, 1]);
}
