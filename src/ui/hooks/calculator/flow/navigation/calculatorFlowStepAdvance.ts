/**
 * @file shared next-step navigation for calculator flows.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { resolveAdjacentVisibleStepIndex } from "@/contracts/calculator/flowStepVisibility";

/** Wizard setters used when moving to the next visible Step. */
export type CalculatorStepAdvanceSetters = {
  /** Opens or closes the final Offer. */
  setIsFinal: (value: boolean) => void;
  /** Updates the active Step index. */
  setStepIndex: (update: (index: number) => number) => void;
};

/** Inputs for advancing to the next visible Step. */
type CalculatorStepAdvanceInput = CalculatorStepAdvanceSetters & {
  /** Active branch definition. */
  flowDefinition: FlowDefinition;
  /** Current calculator answers. */
  answers: FlowAnswers;
  /** Active Step index. */
  stepIndex: number;
};

/**
 * Advances to the next visible Step, or opens the final Offer at the end.
 *
 * @param input - Flow context and wizard setters.
 */
export function advanceToNextVisibleStep(
  input: CalculatorStepAdvanceInput,
): void {
  const next = resolveAdjacentVisibleStepIndex(
    input.flowDefinition,
    input.answers,
    input.stepIndex,
    1,
  );
  if (next === undefined) {
    input.setIsFinal(true);
    return;
  }
  input.setStepIndex(() => next);
}
