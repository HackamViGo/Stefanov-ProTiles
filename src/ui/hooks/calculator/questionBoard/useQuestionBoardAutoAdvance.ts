/**
 * @file delayed auto-advance timer for auto steps.
 */
"use client";

import { cleanQuantities } from "@/contracts/calculator/answers";
import { shouldAutoAdvance } from "@/contracts/calculator/advance";
import type { StepAnswers } from "@/contracts/calculator/types";
import { useCallback, useEffect, useRef } from "react";
import {
  questionBoardAutoAdvanceDelayMs,
  readPrefersReducedMotion,
} from "./questionBoardMotion";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";

type Core = ReturnType<typeof useQuestionBoardCore>;

/**
 * Schedules auto-advance after a satisfied auto step changes.
 *
 * @param core - Wizard state from useQuestionBoardCore.
 * @param commitAndAdvance - Persists answers and moves forward.
 * @returns Timer controls and schedule callback.
 */
export function useQuestionBoardAutoAdvance(
  core: Core,
  commitAndAdvance: (cleaned: StepAnswers) => void,
) {
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftRef = useRef(core.draft);
  useEffect(() => {
    draftRef.current = core.draft;
  }, [core.draft]);

  const clearAdvanceTimer = useCallback((): void => {
    if (advanceTimer.current !== null) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }, []);
  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  const scheduleAutoAdvance = useCallback(
    (answers: StepAnswers) => {
      const currentStep = core.currentStep;
      if (currentStep === undefined || currentStep.advance !== "auto") {
        return;
      }
      if (!shouldAutoAdvance(currentStep, answers)) {
        return;
      }
      clearAdvanceTimer();
      const delay = questionBoardAutoAdvanceDelayMs(readPrefersReducedMotion());
      advanceTimer.current = setTimeout(() => {
        advanceTimer.current = null;
        const step = core.currentStep;
        const latest = draftRef.current;
        if (step === undefined) {
          return;
        }
        commitAndAdvance(cleanQuantities(step, latest));
      }, delay);
    },
    [clearAdvanceTimer, commitAndAdvance, core],
  );

  return { clearAdvanceTimer, scheduleAutoAdvance };
}
