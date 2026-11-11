/**
 * @file step progress for the calculator workspace column.
 */

import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { resolveWizardStepProgress } from "@/contracts/calculator/flowStepVisibility";

/**
 * Progress numbers when a branch step is active.
 *
 * @param flowDefinition - Parsed branch flow.
 * @param answers - Current answers.
 * @param stepIndex - Physical step index on screen.
 * @returns Progress for the progress bar, or undefined on hub/final.
 */
export function resolveCalculatorWorkspaceStepProgress(
  flowDefinition: FlowDefinition | null,
  answers: FlowAnswers,
  stepIndex: number | undefined,
): { current: number; total: number } | undefined {
  if (flowDefinition === null || stepIndex === undefined) {
    return undefined;
  }
  return resolveWizardStepProgress(flowDefinition, answers, stepIndex);
}
