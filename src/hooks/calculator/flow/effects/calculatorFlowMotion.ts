/**
 * @file motion preferences for calculator wizard side effects.
 */

/** Auto-advance delay when motion is allowed (U9). */
export const CALCULATOR_AUTO_ADVANCE_MS = 300;

/**
 * Delay before auto-advance; zero when reduced motion is requested.
 *
 * @param prefersReducedMotion - `matchMedia('(prefers-reduced-motion: reduce)')`.
 * @returns Delay in milliseconds before auto-advance.
 */
export function calculatorAutoAdvanceDelayMs(
  prefersReducedMotion: boolean,
): number {
  return prefersReducedMotion ? 0 : CALCULATOR_AUTO_ADVANCE_MS;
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

/**
 * Scroll behavior for calculator jumps (U13, U12).
 *
 * @param prefersReducedMotion - Whether to avoid smooth scrolling.
 * @returns `auto` or `smooth` for `scrollIntoView`.
 */
export function calculatorScrollBehavior(
  prefersReducedMotion: boolean,
): ScrollBehavior {
  return prefersReducedMotion ? "auto" : "smooth";
}
