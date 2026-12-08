/**
 * @file branch wizard state for QuestionBoard and SummaryBoard (SPEC C3-8, C3-10).
 */
"use client";

import {
  buildQuestionBoardSlice,
  type SummaryBoardHookInput,
  type UseQuestionBoardProps,
} from "@/contracts/calculator/questionBoardViewModel";
import { useMemo } from "react";
import { useQuestionBoardCommit } from "./questionBoard/useQuestionBoardCommit";
import { useQuestionBoardCore } from "./questionBoard/useQuestionBoardCore";
import { useQuestionBoardHandlers } from "./questionBoard/useQuestionBoardHandlers";
/**
 * Holds branch answers, navigation, persistence and summary view models.
 *
 * @param props - Branch loader output, storage and navigation callbacks.
 * @returns Props slices for QuestionBoard and SummaryBoard.
 */
export function useQuestionBoard(props: UseQuestionBoardProps): {
  questionBoard: ReturnType<typeof buildQuestionBoardSlice>;
  summaryBoard: SummaryBoardHookInput;
  screen: SummaryBoardHookInput["screen"];
} {
  const core = useQuestionBoardCore(props);
  const commit = useQuestionBoardCommit(props, core);
  const handlers = useQuestionBoardHandlers(props, core, commit);

  const questionBoard = useMemo(
    () =>
      buildQuestionBoardSlice({
        branch: props.branch,
        workspaceStep: core.currentWorkspaceStep,
        step: core.currentStep,
        visibleStepCount: core.visibleSteps.length,
        stepIndex: core.stepIndex,
        draft: core.draft,
        quantityStrings: core.quantityStrings,
        attemptedAdvance: core.attemptedAdvance,
        activeNudgeGroupId: core.activeNudgeGroupId,
        openPrompt: core.openPrompt,
        showStep: core.screen === "step",
        onSelect: handlers.handleSelect,
        onQuantityChange: handlers.handleSetQuantityString,
        onQuantityBlurClear: handlers.handleQuantityBlurClear,
        onEscape: handlers.handleEscape,
        onBack: handlers.handleBack,
        onContinue: handlers.tryContinue,
        onPromptConfirm: () => {
          handlers.handlePromptAnswer("yes");
        },
        onPromptCancel: () => {
          handlers.handlePromptAnswer("no");
        },
      }),
    [core, handlers, props.branch],
  );

  const summaryBoard: SummaryBoardHookInput = {
    branch: props.branch,
    summary: core.summaryViewModel,
    screen: core.screen,
    storage: props.storage,
    tariffVersion: props.tariffVersion,
    navigateToHub: props.navigateToHub,
    navigateToContacts: props.navigateToContacts,
    onRestart: () => {
      props.storage.clearProgress(props.branch.id);
      props.storage.clearHandoff();
      props.navigateToHub();
    },
  };

  return {
    questionBoard,
    summaryBoard,
    screen: core.screen,
  };
}
