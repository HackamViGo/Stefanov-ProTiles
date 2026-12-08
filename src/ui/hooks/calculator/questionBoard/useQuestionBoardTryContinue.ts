/**
 * @file manual Continue handler for useQuestionBoard.
 */
"use client";

import {
  cleanQuantities,
  prunePromptAnswers,
  promptTriggeredByQuantities,
} from "@/contracts/calculator/answers";
import {
  findBlockingNudge,
  isStepSatisfied,
} from "@/contracts/calculator/advance";
import type { StepAnswers } from "@/contracts/calculator/types";
import { useCallback } from "react";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";

type Core = ReturnType<typeof useQuestionBoardCore>;

/**
 * Validates the step and either commits or surfaces nudges / prompts.
 *
 * @param core - Wizard state from useQuestionBoardCore.
 * @param commitAndAdvance - Persists answers and moves forward.
 * @returns tryContinue callback.
 */
export function useQuestionBoardTryContinue(
  core: Core,
  commitAndAdvance: (cleaned: StepAnswers) => void,
) {
  return useCallback(() => {
    const currentStep = core.currentStep;
    if (currentStep === undefined || core.screen !== "step") {
      return;
    }
    const pruned = prunePromptAnswers(currentStep, core.draft);
    if (pruned !== core.draft) {
      core.setDraft(pruned);
    }
    const cleaned = cleanQuantities(currentStep, pruned);
    if (!isStepSatisfied(currentStep, cleaned)) {
      core.setAttemptedAdvance(true);
      return;
    }
    const blocking = findBlockingNudge({
      step: currentStep,
      answers: cleaned,
      dismissedNudgeGroupIds: core.dismissedNudges,
    });
    if (blocking !== undefined) {
      core.setDismissedNudges((prev) => ({
        ...prev,
        [blocking.groupId]: true,
      }));
      core.setActiveNudgeGroupId(blocking.groupId);
      return;
    }
    const prompt = currentStep.prompt;
    if (
      prompt !== undefined &&
      promptTriggeredByQuantities(prompt, cleaned) &&
      cleaned.prompts?.[prompt.id] === undefined
    ) {
      core.setOpenPrompt(prompt);
      return;
    }
    commitAndAdvance(cleaned);
  }, [commitAndAdvance, core]);
}
