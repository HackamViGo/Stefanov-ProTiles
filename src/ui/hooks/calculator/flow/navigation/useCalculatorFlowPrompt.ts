/**
 * @file debris prompt state for calculator wizard.
 */

import { useCallback, useState } from "react";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import type {
  FlowDefinition,
  PromptDefinition,
} from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { prunePromptAnswers } from "@/contracts/calculator/flowPrompt";
import {
  advanceAfterPromptAnswer,
  runTryAdvanceWithPrompt,
} from "./calculatorFlowPromptAdvance";
import type { CalculatorWizardStateSetters } from "../state/calculatorFlowTypes";

/**
 * Manages open prompt dialog and answered prompts.
 */
/**
 * Manages open prompt dialog and answered prompts.
 *
 * @param input - Flow step context and wizard setters.
 * @returns Prompt state and navigation helpers.
 */
export function useCalculatorFlowPrompt(input: {
  stepIndex: number;
  canGoNext: boolean;
  flowDefinition: FlowDefinition | null;
  currentStep: FlowViewModel["steps"][number] | null;
  answers: FlowAnswers;
  shouldBlockAdvanceForNudge: () => boolean;
  markAttemptedAdvance: () => void;
  setAnswers: CalculatorWizardStateSetters["setAnswers"];
  setStepIndex: CalculatorWizardStateSetters["setStepIndex"];
  setIsFinal: CalculatorWizardStateSetters["setIsFinal"];
  clearAdvanceTimer: () => void;
}) {
  const [openPrompt, setOpenPrompt] = useState<PromptDefinition | null>(null);
  const step = input.flowDefinition?.steps[input.stepIndex];

  const syncPromptAnswers = useCallback(
    (next: FlowAnswers) =>
      input.flowDefinition === null
        ? next
        : prunePromptAnswers(input.flowDefinition, next),
    [input.flowDefinition],
  );

  const tryAdvance = useCallback(() => {
    if (!input.canGoNext) {
      input.markAttemptedAdvance();
      input.shouldBlockAdvanceForNudge();
      return;
    }
    if (input.shouldBlockAdvanceForNudge()) {
      return;
    }
    runTryAdvanceWithPrompt({
      ...input,
      stepPrompt: step?.prompt,
      setOpenPrompt,
    });
  }, [input, step?.prompt]);

  const answerPrompt = useCallback(
    (answer: "yes" | "no") => {
      const active = openPrompt ?? step?.prompt;
      setOpenPrompt(null);
      if (active === undefined || input.flowDefinition === null) {
        return;
      }
      advanceAfterPromptAnswer({
        active,
        answer,
        answers: input.answers,
        flowDefinition: input.flowDefinition,
        stepIndex: input.stepIndex,
        setAnswers: input.setAnswers,
        setStepIndex: input.setStepIndex,
        setIsFinal: input.setIsFinal,
      });
    },
    [input, openPrompt, step?.prompt],
  );

  return {
    openPrompt,
    tryAdvance,
    answerPrompt,
    dismissPrompt: useCallback(() => {
      setOpenPrompt(null);
    }, []),
    syncPromptAnswers,
  };
}
