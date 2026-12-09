/**
 * @file back navigation handler for useQuestionBoard.
 */
"use client";

import { resolveStateAfterBack } from "@/contracts/calculator/flow";
import { useCallback } from "react";
import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import type { QuestionBoardRuntimeProps } from "./questionBoardRuntimeProps";
import { useHandlerStateRef } from "./useHandlerStateRef";

type Core = ReturnType<typeof useQuestionBoardCore>;
type Commit = ReturnType<typeof useQuestionBoardCommit>;

/**
 * Hub and back-step navigation handler.
 *
 * @param props - Branch loader props.
 * @param core - Wizard state from useQuestionBoardCore.
 * @param commit - Commit helpers from useQuestionBoardCommit.
 * @returns Back handler.
 */
export function useQuestionBoardNavigationHandlers(
  props: QuestionBoardRuntimeProps,
  core: Core,
  commit: Commit,
) {
  const { branch, navigateToHub } = props;
  const state = useHandlerStateRef({ branch, navigateToHub, core, commit });
  return {
    handleBack: useCallback(() => {
      const live = state.current;
      live.commit.clearAdvanceTimer();
      const currentStep = live.core.currentStep;
      if (currentStep === undefined) {
        return;
      }
      const target = resolveStateAfterBack({
        branch: live.branch,
        committed: live.core.committed,
        currentStepId: currentStep.id,
      });
      if (target?.kind === "hub") {
        live.navigateToHub();
        return;
      }
      if (target?.kind === "step") {
        live.commit.applyStepTransition(target.stepId, "step");
      }
    }, [state]),
  };
}
