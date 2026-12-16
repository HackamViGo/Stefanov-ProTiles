/**
 * @file index math for the home project covers (C14-10).
 */

/**
 * Wraps a cover index so the arrows loop from last to first and back.
 *
 * @param index - Wanted index, may be below 0 or past the end.
 * @param count - Number of covers, at least 1.
 * @returns Index in `0..count-1`.
 */
export function wrapCoverIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

/**
 * Finds the cover shown for a scroll position.
 *
 * @param scrollLeft - Horizontal scroll of the track in pixels.
 * @param slideWidth - Width of one slide in pixels.
 * @param count - Number of covers, at least 1.
 * @returns Rounded index clamped to `0..count-1`; 0 when the width is not positive.
 */
export function coverIndexFromScroll(
  scrollLeft: number,
  slideWidth: number,
  count: number,
): number {
  if (slideWidth <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(scrollLeft / slideWidth)));
}

/** One arrow step on the looped cover track: an optional instant jump, then a smooth scroll. */
export type CoverStep = {
  /** Slide to jump to without animation first, or null for none. */
  jumpTo: number | null;
  /** Slide to scroll to smoothly. */
  target: number;
};

/**
 * Plans one arrow step on a looped track. The track holds `count + 1`
 * slides: slide `count` repeats slide 0, so "next" on the last cover slides
 * on to the first in the same direction. "Previous" on the first cover jumps
 * to that repeat (it looks the same) and slides back to the last cover.
 *
 * @param from - Slide the track shows or is already moving to.
 * @param step - 1 for next, -1 for previous.
 * @param count - Number of real covers.
 * @returns The step; a single cover never moves.
 */
export function planCoverStep(
  from: number,
  step: 1 | -1,
  count: number,
): CoverStep {
  if (count <= 1) return { jumpTo: null, target: 0 };
  if (step < 0 && from <= 0) return { jumpTo: count, target: count - 1 };
  return { jumpTo: null, target: Math.min(count, Math.max(0, from + step)) };
}
