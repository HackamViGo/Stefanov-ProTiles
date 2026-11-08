/**
 * @file DOM side effects on calculator step transitions (U13).
 */

import { formatStepProgressAnnounce } from "@/contracts/calculator/stepAnnounce";
import { calculatorScrollBehavior, readPrefersReducedMotion } from "./calculatorFlowMotion";

/**
 * Scrolls the workspace below the fixed header.
 */
export function scrollCalculatorWorkspace(): void {
  const reduced = readPrefersReducedMotion();
  document
    .getElementById("calculator-workspace")
    ?.scrollIntoView({
      behavior: calculatorScrollBehavior(reduced),
      block: "start",
    });
}

/**
 * Moves focus to the active step question (`U13`).
 */
export function focusCalculatorStepHeading(): void {
  const heading = document.getElementById("calculator-step-title");
  if (heading instanceof HTMLElement) {
    heading.focus({ preventScroll: true });
  }
}

/**
 * Announces step position in the polite live region.
 *
 * @param template - Copy template with `{current}` and `{total}`.
 * @param current - One-based step index.
 * @param total - Question step count.
 */
export function announceCalculatorStepProgress(
  template: string,
  current: number,
  total: number,
): void {
  const live = document.getElementById("calculator-step-live");
  if (live === null) {
    return;
  }
  live.textContent = formatStepProgressAnnounce(template, current, total);
}
