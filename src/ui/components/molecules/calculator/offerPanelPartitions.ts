/**
 * @file splits estimate lines for the offer panel.
 */

import type { EstimateViewModel } from "@/contracts/calculator/viewModels";

/**
 * Partitions estimate lines into included/after groups.
 *
 * @param estimate - Live or final estimate.
 * @returns Grouped lines and whether a total label exists.
 */
export function partitionOfferLines(estimate: EstimateViewModel): {
  included: EstimateViewModel["lines"];
  after: EstimateViewModel["lines"];
  hasTotal: boolean;
} {
  const included = estimate.lines.filter((line) => line.group === "included");
  const after = estimate.lines.filter((line) => line.group === "after");
  return {
    included,
    after,
    hasTotal: estimate.totalLabelBg !== undefined,
  };
}
