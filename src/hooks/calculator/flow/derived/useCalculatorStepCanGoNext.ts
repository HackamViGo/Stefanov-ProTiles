/**
 * @file whether required groups on the active step are satisfied.
 */

import { useMemo } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

/**
 * Evaluates required group coverage for the manual Next control.
 *
 * @param currentStep - Active step or null.
 * @param displayAnswers - Coerced wizard answers.
 * @returns True when every required group has a selection.
 */
export function useCalculatorStepCanGoNext(
  currentStep: FlowViewModel["steps"][number] | null,
  displayAnswers: FlowAnswers,
): boolean {
  return useMemo(() => {
    if (currentStep === null) {
      return false;
    }
    return currentStep.requiredGroups.every(
      (groupId) => (displayAnswers.selected[groupId]?.length ?? 0) > 0,
    );
  }, [currentStep, displayAnswers.selected]);
}
