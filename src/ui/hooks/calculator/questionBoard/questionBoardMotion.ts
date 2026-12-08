/**
 * @file browser motion preference for QuestionBoard auto-advance.
 */

const QUESTION_BOARD_AUTO_ADVANCE_MS = 300;

/**
 * Delay before auto-advance; zero when reduced motion is requested.
 *
 * @param prefersReducedMotion - `matchMedia('(prefers-reduced-motion: reduce)')`.
 * @returns Delay in milliseconds.
 */
export function questionBoardAutoAdvanceDelayMs(
  prefersReducedMotion: boolean,
): number {
  return prefersReducedMotion ? 0 : QUESTION_BOARD_AUTO_ADVANCE_MS;
}

/**
 * Reads reduced-motion preference in the browser.
 *
 * @returns True when the user prefers reduced motion.
 */
export function readPrefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
