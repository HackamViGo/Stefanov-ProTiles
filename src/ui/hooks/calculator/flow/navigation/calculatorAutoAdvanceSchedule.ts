/**
 * @file delayed auto-advance after exclusive picks.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { resolveAutoStepAdvance } from "@/contracts/calculator/estimateFlowNavigation";
import { resolveAdjacentVisibleStepIndex } from "@/contracts/calculator/flowStepVisibility";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

/** Pick context passed from selection handlers. */
export type CalculatorAutoAdvancePick = {
  /** Parsed branch flow. */
  definition: FlowDefinition;
  /** Active step view model. */
  step: FlowViewModel["steps"][number];
  /** Answers snapshot when the pick occurred. */
  answers: FlowAnswers;
  /** Group that received the exclusive pick. */
  groupId: string;
  /** Option id from the click. */
  pickedOptionId: string;
};

/** Arguments for scheduling auto-advance. */
export type ScheduleCalculatorAutoAdvanceInput = CalculatorAutoAdvancePick & {
  /** Physical index of the auto step. */
  stepIndex: number;
  /** Opens the final screen. */
  setIsFinal: (value: boolean) => void;
  /** Updates wizard step index. */
  setStepIndex: (update: (index: number) => number) => void;
};

/**
 * Applies auto-advance after the motion delay.
 *
 * @param input - Flow context and wizard setters.
 */
export function runCalculatorAutoAdvance(
  input: ScheduleCalculatorAutoAdvanceInput,
): void {
  const target = resolveAutoStepAdvance({
    flow: input.definition,
    stepIndex: input.stepIndex,
    groupId: input.groupId,
    pickedOptionId: input.pickedOptionId,
    answers: input.answers,
  });
  if (target === "final") {
    input.setIsFinal(true);
    return;
  }
  const next = resolveAdjacentVisibleStepIndex(
    input.definition,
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
