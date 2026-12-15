/**
 * @file the desktop scroll range of a layer reveal, from measured page geometry.
 */

import type { ServiceDetailRevealWideRun } from "@/contracts/services/serviceDetailBands";

/** Timing of a manifest without `wideRun`; the values the stairs were tuned with. */
const DEFAULT_TIMING: ServiceDetailRevealWideRun = {
  startTop: 260,
  endBottom: 1.08,
  minPx: 230,
};

/** Page geometry of a reveal, in CSS px; `trackTop` is measured from the page top. */
export type WideRunGeometry = {
  /** Track top from the page top. */
  trackTop: number;
  /** Height of the whole track. */
  trackHeight: number;
  /** Height of the pinned frame. */
  frameHeight: number;
  /** Where the frame pins, below the header. */
  headerHeight: number;
  /** Window height. */
  viewportHeight: number;
  /** Largest scroll position the page reaches. */
  maxScroll: number;
};

/** A scroll range, or `timed` when the page is too short to scroll through one. */
export type WideRun =
  { kind: "scroll"; startY: number; endY: number } | { kind: "timed" };

/**
 * Plans the desktop run. It never starts before the page top, so the floor is
 * bare on load, and never runs shorter than `minPx`, so tall screens (where the
 * track end is already in view) keep a positive length.
 *
 * @param geometry - Measured page geometry.
 * @param timing - The manifest's `wideRun`; the default when absent.
 * @returns The scroll range, or `timed` when half the frame would leave the screen first.
 */
export function planWideRun(
  geometry: WideRunGeometry,
  timing: ServiceDetailRevealWideRun = DEFAULT_TIMING,
): WideRun {
  const { trackTop, trackHeight, frameHeight, headerHeight } = geometry;
  const bottom = trackTop + trackHeight;
  const startY = Math.max(0, trackTop - timing.startTop);
  const endY = Math.max(
    bottom - timing.endBottom * geometry.viewportHeight,
    startY + timing.minPx,
  );
  const latest = Math.min(
    bottom - headerHeight - frameHeight / 2,
    geometry.maxScroll,
  );
  return endY > latest ? { kind: "timed" } : { kind: "scroll", startY, endY };
}

/**
 * Progress of a scroll run.
 *
 * @param scrollY - Current scroll position.
 * @param run - The planned range.
 * @returns 0 at `startY` and above, 1 at `endY` and below.
 */
export function wideProgress(
  scrollY: number,
  run: { startY: number; endY: number },
): number {
  const value = (scrollY - run.startY) / (run.endY - run.startY);
  return Math.min(1, Math.max(0, value));
}
