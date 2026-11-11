/**
 * @file auto-advance and step navigation for calculator wizard.
 */

import { useCallback, useEffect, useRef } from "react";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { selectionRequestsFinal } from "@/contracts/calculator/estimateFlowNavigation";
import { skipAfterStepIndex } from "@/contracts/calculator/estimateFlowRouting";
import { resolveAdjacentVisibleStepIndex } from "@/contracts/calculator/flowStepVisibility";
import {
  runCalculatorAutoAdvance,
  type CalculatorAutoAdvancePick,
} from "./calculatorAutoAdvanceSchedule";
import {
  calculatorAutoAdvanceDelayMs,
  readPrefersReducedMotion,
} from "../effects/calculatorFlowMotion";

/**
 * Schedules auto-advance after exclusive auto steps.
 *
 * @param deps - Timer, step, and state setters.
 * @returns Auto-advance scheduler and timer cleanup.
 */
export function useCalculatorAutoAdvance({
  stepIndex,
  setStepIndex,
  setIsFinal,
}: {
  stepIndex: number;
  setStepIndex: (update: (index: number) => number) => void;
  setIsFinal: (value: boolean) => void;
}): {
  scheduleAutoAdvance: (pick: CalculatorAutoAdvancePick) => void;
  clearAdvanceTimer: () => void;
} {
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAdvanceTimer = useCallback((): void => {
    if (advanceTimer.current !== null) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }, []);

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  const scheduleAutoAdvance = useCallback(
    (pick: CalculatorAutoAdvancePick) => {
      if (pick.step.advance !== "auto") {
        return;
      }
      clearAdvanceTimer();
      const delay = calculatorAutoAdvanceDelayMs(readPrefersReducedMotion());
      advanceTimer.current = setTimeout(() => {
        advanceTimer.current = null;
        runCalculatorAutoAdvance({
          ...pick,
          stepIndex,
          setIsFinal,
          setStepIndex,
        });
      }, delay);
    },
    [clearAdvanceTimer, setIsFinal, setStepIndex, stepIndex],
  );

  return { scheduleAutoAdvance, clearAdvanceTimer };
}

/**
 * Advances to final or next step when Next is enabled.
 *
 * @param input - Flow definition, answers, and state setters.
 */
export function advanceCalculatorStep(input: {
  flowDefinition: FlowDefinition;
  answers: FlowAnswers;
  stepIndex: number;
  setIsFinal: (value: boolean) => void;
  setStepIndex: (update: (index: number) => number) => void;
}): void {
  if (selectionRequestsFinal(input.flowDefinition, input.answers)) {
    input.setIsFinal(true);
    return;
  }
  if (skipAfterStepIndex(input.flowDefinition, input.answers) !== undefined) {
    input.setIsFinal(true);
    return;
  }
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

/**
 * Moves to the previous visible step or resets the branch picker at step 0.
 *
 * @param input - Flow, answers, and wizard setters.
 * @returns New step index, or `branch-picker` at step 0.
 */
export function retreatCalculatorStep(input: {
  flowDefinition: FlowDefinition;
  answers: FlowAnswers;
  stepIndex: number;
  setStepIndex: (update: (index: number) => number) => void;
}): number | "branch-picker" {
  const previous = resolveAdjacentVisibleStepIndex(
    input.flowDefinition,
    input.answers,
    input.stepIndex,
    -1,
  );
  if (previous === undefined) {
    return "branch-picker";
  }
  input.setStepIndex(() => previous);
  return previous;
}
