/**
 * @file collapse rules for sticky offer line lists.
 */

import type { EstimateLineViewModel } from "@/contracts/calculator/viewModels";

/** Max visible lines before “+N more” appears (question screens). */
export const OFFER_COLLAPSE_THRESHOLD = 6;

/**
 * Slices offer lines when the list is collapsed on question screens.
 *
 * @param lines - Group lines to show.
 * @param expanded - User expanded the full list.
 * @param finalMode - Final screen shows every line.
 * @returns Visible lines and how many remain hidden.
 */
export function visibleOfferLines(
  lines: EstimateLineViewModel[],
  expanded: boolean,
  finalMode: boolean,
): { lines: EstimateLineViewModel[]; hiddenCount: number } {
  if (finalMode || expanded || lines.length <= OFFER_COLLAPSE_THRESHOLD) {
    return { lines, hiddenCount: 0 };
  }
  const shown = OFFER_COLLAPSE_THRESHOLD - 1;
  return {
    lines: lines.slice(0, shown),
    hiddenCount: lines.length - shown,
  };
}

/**
 * Modifier class for final-screen after-visit chips layout.
 *
 * @param finalMode - Final offer panel.
 * @param groupKey - Line group id.
 * @returns BEM modifier segment or empty string.
 */
export function offerLinesClassName(
  finalMode: boolean,
  groupKey: string,
): string {
  const base = "calculator-offer__lines";
  if (finalMode && groupKey === "after") {
    return `${base} ${base}--chips`;
  }
  return base;
}

/**
 * Builds the aside class list for calculator or contacts-embedded offer panels.
 * Contacts hand-off must use `--embedded` so calculator `--final` 2-column
 * grid CSS cannot crush lines in a narrow sidebar.
 *
 * @param input - Layout flags from OfferSummary props.
 * @returns Space-separated class names for the offer aside.
 */
export function offerPanelAsideClassName(input: {
  finalMode?: boolean;
  embedded?: boolean;
}): string {
  if (input.embedded === true) {
    return "calculator-offer calculator-offer--embedded";
  }
  if (input.finalMode === true) {
    return "calculator-offer calculator-offer--final";
  }
  return "calculator-offer";
}
