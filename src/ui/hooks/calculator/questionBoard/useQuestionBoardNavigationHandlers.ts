/**
 * @file back navigation handler for useQuestionBoard.
 */
"use client";

import { resolveStateAfterBack } from "@/contracts/calculator/flow";
import { useCallback } from "react";
import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";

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
  props: UseQuestionBoardProps,
  core: Core,
  commit: Commit,
) {
  const { branch, navigateToHub } = props;
  return {
    handleBack: useCallback(() => {
      commit.clearAdvanceTimer();
      const currentStep = core.currentStep;
      if (currentStep === undefined) {
        return;
      }
      const target = resolveStateAfterBack({
        branch,
        committed: core.committed,
        currentStepId: currentStep.id,
      });
      if (target?.kind === "hub") {
        navigateToHub();
        return;
      }
      if (target?.kind === "step") {
        commit.applyStepTransition(target.stepId, "step");
      }
    }, [branch, commit, core, navigateToHub]),
  };
}
