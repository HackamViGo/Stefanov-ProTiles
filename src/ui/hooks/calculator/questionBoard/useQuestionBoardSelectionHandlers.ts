/**
 * @file select and quantity handlers for useQuestionBoard.
 */
"use client";

import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import { useQuestionBoardChoiceHandlers } from "./useQuestionBoardChoiceHandlers";
import { useQuestionBoardQuantityHandlers } from "./useQuestionBoardQuantityHandlers";

/**
 * Selection, quantity and prompt handlers.
 *
 * @param core - Wizard state from useQuestionBoardCore.
 * @param commit - Commit helpers from useQuestionBoardCommit.
 * @returns Handlers wired to contracts.
 */
export function useQuestionBoardSelectionHandlers(
  core: ReturnType<typeof useQuestionBoardCore>,
  commit: ReturnType<typeof useQuestionBoardCommit>,
) {
  return {
    ...useQuestionBoardChoiceHandlers(core, commit),
    ...useQuestionBoardQuantityHandlers(core, commit),
  };
}
