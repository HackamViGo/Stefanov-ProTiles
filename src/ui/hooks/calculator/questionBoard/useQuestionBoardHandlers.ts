/**
 * @file selection and navigation handlers for useQuestionBoard.
 */
"use client";

import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import { useQuestionBoardNavigationHandlers } from "./useQuestionBoardNavigationHandlers";
import { useQuestionBoardSelectionHandlers } from "./useQuestionBoardSelectionHandlers";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";

/**
 * Selection, quantity, escape and back handlers.
 *
 * @param props - Hook props from the branch template.
 * @param core - State slice from useQuestionBoardCore.
 * @param commit - Commit helpers from useQuestionBoardCommit.
 * @returns Event handlers for QuestionBoard.
 */
export function useQuestionBoardHandlers(
  props: UseQuestionBoardProps,
  core: ReturnType<typeof useQuestionBoardCore>,
  commit: ReturnType<typeof useQuestionBoardCommit>,
) {
  const selection = useQuestionBoardSelectionHandlers(core, commit);
  const navigation = useQuestionBoardNavigationHandlers(props, core, commit);
  return {
    ...selection,
    ...navigation,
    tryContinue: commit.tryContinue,
  };
}
