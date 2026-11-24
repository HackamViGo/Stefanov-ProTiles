/**
 * @file final-screen accordion labels with filled counts.
 */

import type { CalculatorFinalLayoutCopy } from "./calculatorPage";
import { fillCountTemplate } from "./fillCountTemplate";

/** Count-filled included/after toggle summaries. */
export type OfferToggleLabels = {
  /** Accordion summary for included lines. */
  includedBg: string;
  /** Accordion summary for after-visit lines. */
  afterBg: string;
};

/**
 * Builds offer accordion titles from page copy and line counts.
 *
 * @param finalLayout - `finalLayout` block from calculator page copy.
 * @param includedCount - Included line count.
 * @param afterCount - After-visit line count.
 * @returns Labels for `OfferSummary` toggle summaries.
 */
export function buildOfferToggleLabels(
  finalLayout: CalculatorFinalLayoutCopy,
  includedCount: number,
  afterCount: number,
): OfferToggleLabels {
  return {
    includedBg: fillCountTemplate(finalLayout.includedToggleBg, includedCount),
    afterBg: fillCountTemplate(finalLayout.afterToggleBg, afterCount),
  };
}
