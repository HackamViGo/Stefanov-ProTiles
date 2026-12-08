/**
 * @file step commit, continue and auto-advance for useQuestionBoard.
 */
"use client";

import {
  resolveStateAfterForwardCommit,
  stepCommitsToFinal,
} from "@/contracts/calculator/flow";
import { buildSnapshot } from "@/contracts/calculator/persistence";
import type { StepAnswers } from "@/contracts/calculator/types";
import { useCallback } from "react";
import { useQuestionBoardAutoAdvance } from "./useQuestionBoardAutoAdvance";
import { useQuestionBoardStepTransition } from "./useQuestionBoardStepTransition";
import { useQuestionBoardTryContinue } from "./useQuestionBoardTryContinue";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";

type Core = ReturnType<typeof useQuestionBoardCore>;

/**
 * Commit, continue and delayed auto-advance handlers.
 *
 * @param props - Hook props from the branch template.
 * @param core - State slice from useQuestionBoardCore.
 * @returns Commit and navigation handlers.
 */
export function useQuestionBoardCommit(
  props: UseQuestionBoardProps,
  core: Core,
) {
  const applyStepTransition = useQuestionBoardStepTransition(core);

  const commitAndAdvance = useCallback(
    (cleaned: StepAnswers) => {
      const currentStep = core.currentStep;
      if (currentStep === undefined) {
        return;
      }
      const skipNow = stepCommitsToFinal(currentStep, cleaned);
      const nextSkipped = core.skippedToFinal || skipNow;
      const snapshot = buildSnapshot({
        tariffVersion: props.tariffVersion,
        savedAt: Date.now(),
        priorCommitted: core.committed,
        commitStepId: currentStep.id,
        stepAnswers: cleaned,
        ...(nextSkipped ? { skippedToFinal: true as const } : {}),
      });
      core.setCommitted(snapshot.committed);
      core.setSkippedToFinal(nextSkipped);
      props.storage.writeProgress(props.branch.id, JSON.stringify(snapshot));
      const nextState = resolveStateAfterForwardCommit({
        branch: props.branch,
        committed: snapshot.committed,
        commitStep: currentStep,
        skippedToFinal: nextSkipped,
      });
      applyStepTransition(nextState.stepId, nextState.screen);
    },
    [
      applyStepTransition,
      core,
      props.branch,
      props.storage,
      props.tariffVersion,
    ],
  );

  const { clearAdvanceTimer, scheduleAutoAdvance } =
    useQuestionBoardAutoAdvance(core, commitAndAdvance);
  const tryContinue = useQuestionBoardTryContinue(core, commitAndAdvance);

  return {
    commitAndAdvance,
    tryContinue,
    scheduleAutoAdvance,
    applyStepTransition,
    clearAdvanceTimer,
  };
}
