/**
 * @file primitive React state for the calculator wizard.
 */

import { useState } from "react";
import type { BranchId } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { emptyFlowAnswers } from "@/contracts/calculator/answers";

/**
 * Holds branch, step, answers, and quantity field state for the wizard.
 *
 * @param initialBranch - Optional deep-linked branch id.
 * @returns Wizard state values and setters.
 */
export function useCalculatorFlowCoreState(initialBranch?: BranchId) {
  const [branchId, setBranchId] = useState<BranchId | null>(
    initialBranch ?? null,
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<FlowAnswers>(emptyFlowAnswers());
  const [quantityValues, setQuantityValues] = useState<Record<string, string>>(
    {},
  );
  const [isFinal, setIsFinal] = useState(false);

  return {
    branchId,
    setBranchId,
    stepIndex,
    setStepIndex,
    answers,
    setAnswers,
    quantityValues,
    setQuantityValues,
    isFinal,
    setIsFinal,
  };
}
