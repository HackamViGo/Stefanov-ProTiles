/**
 * @file maps pure estimate to calculator offer view model.
 */

import type { FlowDefinition } from "./flow";
import type { Estimate } from "./estimateFlowTypes";
import type { EstimateViewModel } from "./viewModels";

/**
 * Converts estimateFlow output to EstimateViewModel.
 *
 * @param pure - Pure estimate from the engine.
 * @param flow - Branch definition for final copy.
 * @returns UI-ready estimate view model.
 */
export function mapEstimateViewModel(
  pure: Estimate,
  flow: FlowDefinition,
): EstimateViewModel {
  return {
    lines: pure.lines.map((line) => ({
      id: line.id,
      labelBg: line.labelBg,
      ...(line.noteBg !== undefined ? { noteBg: line.noteBg } : {}),
      ...(line.priceLabelBg !== undefined
        ? { priceLabelBg: line.priceLabelBg }
        : {}),
      ...(line.badge !== undefined ? { badge: line.badge } : {}),
      group: line.group,
    })),
    ...(pure.totalLabelBg !== undefined
      ? { totalLabelBg: pure.totalLabelBg }
      : {}),
    afterVisitCount: pure.afterVisitCount,
    emptyOfferBg: flow.finalBg.emptyOfferBg,
    includedGroupBg: flow.finalBg.includedGroupBg,
    afterVisitGroupBg: flow.finalBg.afterVisitGroupBg,
    disclaimerBg: flow.finalBg.disclaimerBg,
    totalRowLabelBg: flow.finalBg.totalLabelBg,
    offerTitleBg: flow.finalBg.offerTitleBg,
  };
}
