/**
 * @file motion value helpers for scroll-reveal layers.
 */
"use client";

import { useTransform, type MotionValue } from "motion/react";

/**
 * Maps scroll progress to opacity for one composited layer.
 *
 * @param progress - Scroll progress for the reveal track.
 * @param index - Layer index in laying order, from 0.
 * @param segmentSize - Scroll range of one segment.
 * @returns Opacity motion value for the layer.
 */
export function useRevealLayerOpacity(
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
 * Maps scroll progress to vertical offset for a layer reveal.
 *
 * @param progress - Scroll progress for the reveal track.
 * @param index - Layer index in laying order, from 0.
 * @param segmentSize - Scroll range of one segment.
 * @returns Vertical offset motion value for the layer.
 */
export function useRevealLayerOffsetY(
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
 * @param layerCount - Number of layers before the final frame.
 * @param segmentSize - Scroll range of one segment.
 * @returns Opacity motion value for the final crossfade.
 */
export function useRevealFinalOpacity(
  progress: MotionValue<number>,
  layerCount: number,
  segmentSize: number,
): MotionValue<number> {
  const start = layerCount * segmentSize;
  const end = start + segmentSize;
  return useTransform(progress, [start, end], [0, 1]);
}
