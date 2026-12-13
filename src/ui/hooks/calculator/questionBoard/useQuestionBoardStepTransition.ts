/**
 * @file step transition side effects after commit.
 */
"use client";

import { quantityStringsFromAnswers } from "@/contracts/calculator/answers";
import { draftAnswersForStep } from "@/contracts/calculator/flow";
import type { QuestionBoardScreen } from "@/contracts/calculator/flow";
import type { CommittedAnswers } from "@/contracts/calculator/types";
import { useCallback } from "react";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";

type Core = ReturnType<typeof useQuestionBoardCore>;

/**
 * Resets draft and UI flags when the active step changes.
 *
 * @param core - Wizard state from useQuestionBoardCore.
 * @returns applyStepTransition callback.
 */
export function useQuestionBoardStepTransition(core: Core) {
  return useCallback(
    (
      stepId: string | undefined,
      nextScreen: QuestionBoardScreen,
      // WHY: a forward commit passes its fresh commits; `core.committed` is still the old render's (C4.5-8).
      committed: CommittedAnswers = core.committed,
    ) => {
      core.setDismissedNudges({});
      core.setActiveNudgeGroupId(undefined);
      core.setAttemptedAdvance(false);
      core.setOpenPrompt(null);
      if (nextScreen === "final" || stepId === undefined) {
        core.setScreen("final");
        return;
      }
      core.setScreen("step");
      core.setCurrentStepId(stepId);
      const nextDraft = draftAnswersForStep(committed, stepId);
      core.setDraft(nextDraft);
      core.setQuantityStrings(quantityStringsFromAnswers(nextDraft));
    },
    [core],
  );
}
