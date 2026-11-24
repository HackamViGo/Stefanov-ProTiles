/**
 * @file final-screen empty-offer message when skip ends the flow early.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition } from "./flow";
import { selectionRequestsFinal } from "./estimateFlowNavigation";
import { skipAfterStepIndex } from "./estimateFlowRouting";

/**
 * Picks empty-slot copy on the final offer panel.
 *
 * @param input - Flow, answers, and finalBg strings.
 * @returns Text for `calculator-offer__empty` when the empty slot is shown.
 */
export function finalOfferEmptyMessageBg(input: {
  flow: FlowDefinition;
  answers: FlowAnswers;
  showEmptySlot: boolean;
  emptyOfferBg: string;
  priorityOfferBg: string;
}): string {
  if (!input.showEmptySlot) {
    return input.emptyOfferBg;
  }
  if (
    selectionRequestsFinal(input.flow, input.answers) ||
    skipAfterStepIndex(input.flow, input.answers) !== undefined
  ) {
    return input.priorityOfferBg;
  }
  return input.emptyOfferBg;
}
