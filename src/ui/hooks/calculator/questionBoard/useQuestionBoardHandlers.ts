/**
 * @file selection and navigation handlers for useQuestionBoard.
 */
"use client";

import { useCallback } from "react";
import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import { useQuestionBoardNavigationHandlers } from "./useQuestionBoardNavigationHandlers";
import { useQuestionBoardSelectionHandlers } from "./useQuestionBoardSelectionHandlers";
import type { QuestionBoardRuntimeProps } from "./questionBoardRuntimeProps";

/**
 * Selection, quantity, escape and back handlers.
 *
 * @param props - Hook props from the branch template.
 * @param core - State slice from useQuestionBoardCore.
 * @param commit - Commit helpers from useQuestionBoardCommit.
 * @returns Event handlers for QuestionBoard.
 */
export function useQuestionBoardHandlers(
  props: QuestionBoardRuntimeProps,
  core: ReturnType<typeof useQuestionBoardCore>,
  commit: ReturnType<typeof useQuestionBoardCommit>,
) {
  const selection = useQuestionBoardSelectionHandlers(core, commit);
  const navigation = useQuestionBoardNavigationHandlers(props, core, commit);
  const { handlePromptAnswer } = selection;
  const handlePromptConfirm = useCallback(() => {
    handlePromptAnswer("yes");
  }, [handlePromptAnswer]);
  const handlePromptCancel = useCallback(() => {
    handlePromptAnswer("no");
  }, [handlePromptAnswer]);
  const handlePromptDismiss = useCallback(() => {
    core.setOpenPrompt(null);
  }, [core]);
  return {
    ...selection,
    ...navigation,
    handlePromptConfirm,
    handlePromptCancel,
    handlePromptDismiss,
    tryContinue: commit.tryContinue,
  };
}
