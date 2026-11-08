/**
 * @file auto-advance and step navigation for calculator wizard.
 */

import { useCallback, useEffect, useRef } from "react";
import type { FlowDefinition } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import { skipAfterStepIndex } from "../../contracts/calculator/estimateFlowRouting";
import type { FlowViewModel } from "../../contracts/calculator/viewModels";
import {
  calculatorAutoAdvanceDelayMs,
  readPrefersReducedMotion,
} from "./calculatorFlowMotion";

type CurrentStep = FlowViewModel["steps"][number];

/**
 * Schedules auto-advance after exclusive auto steps.
 *
 * @param deps - Timer, step, and state setters.
 * @returns Auto-advance scheduler and timer cleanup.
 */
export function useCalculatorAutoAdvance({
  answers,
  stepIndex,
  setStepIndex,
  setIsFinal,
}: {
  answers: FlowAnswers;
  stepIndex: number;
  setStepIndex: (update: (index: number) => number) => void;
  setIsFinal: (value: boolean) => void;
}): {
  scheduleAutoAdvance: (
    definition: FlowDefinition,
    step: CurrentStep,
  ) => void;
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
    (definition: FlowDefinition, step: CurrentStep) => {
      if (step.advance !== "auto") {
        return;
      }
      clearAdvanceTimer();
      const delay = calculatorAutoAdvanceDelayMs(readPrefersReducedMotion());
      advanceTimer.current = setTimeout(() => {
        advanceTimer.current = null;
        const group = step.groups[0];
        const optionId = group ? (answers.selected[group.id]?.[0]) : undefined;
        const option = group?.options.find((row) => row.id === optionId);
        if (option?.routesToFinal === true) {
          setIsFinal(true);
          return;
        }
        if (stepIndex >= definition.steps.length - 1) {
          setIsFinal(true);
          return;
        }
        setStepIndex((index) => index + 1);
      }, delay);
    },
    [answers.selected, clearAdvanceTimer, setIsFinal, setStepIndex, stepIndex],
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
  if (skipAfterStepIndex(input.flowDefinition, input.answers) !== undefined) {
    input.setIsFinal(true);
    return;
  }
  if (input.stepIndex >= input.flowDefinition.steps.length - 1) {
    input.setIsFinal(true);
    return;
  }
  input.setStepIndex((index) => index + 1);
}
