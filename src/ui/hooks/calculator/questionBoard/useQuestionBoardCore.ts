/**
 * @file wizard state, derived models and resume hydration.
 */
"use client";

import { useMemo } from "react";
import { useQuestionBoardDerived } from "./useQuestionBoardDerived";
import { useQuestionBoardWizardState } from "./useQuestionBoardWizardState";
import type { QuestionBoardRuntimeProps } from "./questionBoardRuntimeProps";

/**
 * Core wizard state and resume read for useQuestionBoard.
 *
 * @param props - Branch loader output and storage adapter.
 * @returns Committed answers, draft state and summary view model.
 */
export function useQuestionBoardCore(props: QuestionBoardRuntimeProps) {
  const wizard = useQuestionBoardWizardState(props);
  const derived = useQuestionBoardDerived(props, wizard);
  return useMemo(
    () => ({ ...wizard, ...derived }),
    // WHY: spreading wizard/derived each render broke handler and slice memo (#98).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- granular wizard + derived fields
    [
      wizard.committed,
      wizard.draft,
      wizard.currentStepId,
      wizard.screen,
      wizard.quantityStrings,
      wizard.attemptedAdvance,
      wizard.dismissedNudges,
      wizard.activeNudgeGroupId,
      wizard.openPrompt,
      wizard.skippedToFinal,
      wizard.setCommitted,
      wizard.setDraft,
      wizard.setCurrentStepId,
      wizard.setScreen,
      wizard.setQuantityStrings,
      wizard.setAttemptedAdvance,
      wizard.setDismissedNudges,
      wizard.setActiveNudgeGroupId,
      wizard.setOpenPrompt,
      wizard.setSkippedToFinal,
      derived.measures,
      derived.currentStep,
      derived.currentWorkspaceStep,
      derived.visibleSteps,
      derived.stepIndex,
      derived.summaryViewModel,
    ],
  );
}
