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
