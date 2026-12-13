/**
 * @file memoized QuestionBoard slice for useQuestionBoard (#98 perf).
 */
"use client";

import {
  buildQuestionBoardSlice,
  type UseQuestionBoardProps,
} from "@/contracts/calculator/questionBoardViewModel";
import { useMemo } from "react";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import type { useQuestionBoardHandlers } from "./useQuestionBoardHandlers";

type Core = ReturnType<typeof useQuestionBoardCore>;
type Handlers = ReturnType<typeof useQuestionBoardHandlers>;

/**
 * Builds a memoized QuestionBoard props slice.
 *
 * @param branch - Active branch document.
 * @param core - Memoized wizard state from useQuestionBoardCore.
 * @param handlers - Stable selection and navigation handlers.
 * @returns Slice for QuestionBoard.
 */
export function useQuestionBoardQuestionSlice(
  branch: UseQuestionBoardProps["branch"],
  core: Core,
  handlers: Handlers,
) {
  return useMemo(
    () =>
      buildQuestionBoardSlice({
        branch,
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
        onDeselect: handlers.handleDeselect,
        onQuantityChange: handlers.handleSetQuantityString,
        onQuantityBlurClear: handlers.handleQuantityBlurClear,
        onQuantityBlurCommit: handlers.handleQuantityBlurCommit,
        onEscape: handlers.handleEscape,
        onBack: handlers.handleBack,
        onContinue: handlers.tryContinue,
        onPromptConfirm: handlers.handlePromptConfirm,
        onPromptCancel: handlers.handlePromptCancel,
        onPromptDismiss: handlers.handlePromptDismiss,
      }),
    [
      branch,
      core.currentWorkspaceStep,
      core.currentStep,
      core.visibleSteps.length,
      core.stepIndex,
      core.draft,
      core.quantityStrings,
      core.attemptedAdvance,
      core.activeNudgeGroupId,
      core.openPrompt,
      core.screen,
      handlers.handleSelect,
      handlers.handleDeselect,
      handlers.handleSetQuantityString,
      handlers.handleQuantityBlurClear,
      handlers.handleQuantityBlurCommit,
      handlers.handleEscape,
      handlers.handleBack,
      handlers.tryContinue,
      handlers.handlePromptConfirm,
      handlers.handlePromptCancel,
      handlers.handlePromptDismiss,
    ],
  );
}
