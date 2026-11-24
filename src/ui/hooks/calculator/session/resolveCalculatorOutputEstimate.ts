/**
 * @file resolves the derived Offer estimate exposed by the session.
 */

import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import { finalOfferEmptyMessageBg } from "@/contracts/calculator/finalOfferEmptyMessage";
import type { EstimateViewModel } from "@/contracts/calculator/viewModels";

/** Inputs for resolving the session's derived Offer estimate. */
type CalculatorOutputEstimateInput = {
  /** Active branch definition. */
  flowDefinition: FlowDefinition | null;
  /** Current calculator answers. */
  answers: FlowAnswers;
  /** Current runtime estimate. */
  estimate: EstimateViewModel;
  /** Whether the final Offer is open. */
  isFinal: boolean;
};

/**
 * Resolves final empty-state copy into the derived Offer estimate.
 *
 * @param input - Flow, answers, runtime estimate, and final state.
 * @returns Estimate ready for the Offer organism.
 */
export function resolveCalculatorOutputEstimate(
  input: CalculatorOutputEstimateInput,
): EstimateViewModel {
  if (!input.isFinal || input.flowDefinition === null) {
    return input.estimate;
  }
  const includedCount = input.estimate.lines.filter(
    (line) => line.group === "included",
  ).length;
  const showEmptySlot =
    input.estimate.totalLabelBg === undefined && includedCount === 0;
  return {
    ...input.estimate,
    emptyOfferBg: finalOfferEmptyMessageBg({
      flow: input.flowDefinition,
      answers: input.answers,
      showEmptySlot,
      emptyOfferBg: input.flowDefinition.finalBg.emptyOfferBg,
      priorityOfferBg: input.flowDefinition.finalBg.priorityOfferBg,
    }),
  };
}
