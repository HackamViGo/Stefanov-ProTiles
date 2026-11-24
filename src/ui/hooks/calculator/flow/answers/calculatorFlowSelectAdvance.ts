/**
 * @file applies selection and schedules auto-advance with fresh answers.
 */

import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { cleanEmptyQuantitySelections } from "@/contracts/calculator/cleanEmptyQuantities";
import {
  applyCalculatorGroupSelect,
  coerceExclusiveGroupSelections,
  findFlowOption,
} from "@/contracts/calculator/groupSelection";
import { clearAnswersOnHiddenSteps } from "@/contracts/calculator/flowStepVisibility";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorAutoAdvancePick } from "../navigation/calculatorAutoAdvanceSchedule";
import type { QuantityValuesSetter } from "../state/calculatorFlowTypes";
import { clearGroupQuantityFieldStrings } from "./calculatorFlowClearQuantityFields";

type PickInput = {
  flow: FlowDefinition;
  stepIndex: number;
  groupId: string;
  optionId: string;
  exclusive: boolean;
  prev: FlowAnswers;
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
};

/**
 * Applies one group selection to a copy of answers.
 *
 * @param input - Flow, step, group, and prior answers.
 * @returns Updated answers.
 */
function nextAnswersAfterSelect(input: PickInput): FlowAnswers {
  let next = applyCalculatorGroupSelect({
    flow: input.flow,
    stepIndex: input.stepIndex,
    groupId: input.groupId,
    optionId: input.optionId,
    exclusive: input.exclusive,
    prev: input.prev,
  });
  next = cleanEmptyQuantitySelections(input.flow, next, input.optionId);
  next = coerceExclusiveGroupSelections(input.flow, next);
  clearAnswersOnHiddenSteps(input.flow, next);
  return input.syncPromptAnswers(next);
}

type RunSelectInput = {
  branchId: BranchId;
  currentStep: FlowViewModel["steps"][number];
  flowDefinition: FlowDefinition;
  flowDefinitions: Record<BranchId, FlowDefinition>;
  answers: FlowAnswers;
  groupId: string;
  optionId: string;
  exclusive: boolean;
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
  setAnswers: (next: FlowAnswers) => void;
  setQuantityValues: QuantityValuesSetter;
  scheduleAutoAdvance: (pick: CalculatorAutoAdvancePick) => void;
};

/**
 * Runs a selection click, optionally scheduling auto-advance.
 *
 * @param input - Wizard context and setters.
 */
export function runCalculatorGroupSelect(input: RunSelectInput): void {
  const stepIndex = input.currentStep.index;
  const picked = findFlowOption(
    input.flowDefinition,
    stepIndex,
    input.groupId,
    input.optionId,
  );
  if (picked?.clearsGroup === true) {
    input.setQuantityValues((prev) =>
      clearGroupQuantityFieldStrings(
        input.flowDefinition,
        stepIndex,
        input.groupId,
        prev,
      ),
    );
  }
  const nextAnswers = nextAnswersAfterSelect({
    flow: input.flowDefinition,
    stepIndex,
    groupId: input.groupId,
    optionId: input.optionId,
    exclusive: input.exclusive,
    prev: input.answers,
    syncPromptAnswers: input.syncPromptAnswers,
  });
  input.setAnswers(nextAnswers);
  if (input.exclusive && input.currentStep.advance === "auto") {
    input.scheduleAutoAdvance({
      definition: input.flowDefinitions[input.branchId],
      step: input.currentStep,
      answers: nextAnswers,
      groupId: input.groupId,
      pickedOptionId: input.optionId,
    });
  }
}
