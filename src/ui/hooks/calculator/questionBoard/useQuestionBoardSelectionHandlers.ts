/**
 * @file select, quantity, escape and prompt handlers for useQuestionBoard.
 */
"use client";

import type { BranchGroup, BranchOption } from "@/contracts/calculator/types";
import { useCallback } from "react";
import {
  runEscape,
  runPromptAnswer,
  runDeselect,
  runQuantityBlurClear,
  runQuantityBlurCommit,
  runSelect,
  runSetQuantityString,
} from "./questionBoardSelectionActions";
import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import { useHandlerStateRef } from "./useHandlerStateRef";

/**
 * Selection, quantity, escape and prompt handlers.
 *
 * @param core - Wizard state from useQuestionBoardCore.
 * @param commit - Commit helpers from useQuestionBoardCommit.
 * @returns Handlers wired to contracts.
 */
export function useQuestionBoardSelectionHandlers(
  core: ReturnType<typeof useQuestionBoardCore>,
  commit: ReturnType<typeof useQuestionBoardCommit>,
) {
  const state = useHandlerStateRef({ core, commit });

  const handleSelect = useCallback(
    (group: BranchGroup, option: BranchOption) => {
      runSelect(state.current, group, option);
    },
    [state],
  );

  const handleDeselect = useCallback(
    (group: BranchGroup, option: BranchOption) => {
      runDeselect(state.current, group, option);
    },
    [state],
  );

  const handleEscape = useCallback(() => {
    runEscape(state.current);
  }, [state]);

  const handlePromptAnswer = useCallback(
    (choice: "yes" | "no") => {
      runPromptAnswer(state.current, choice);
    },
    [state],
  );

  const handleSetQuantityString = useCallback(
    (group: BranchGroup, option: BranchOption, raw: string) => {
      runSetQuantityString(state.current, group, option, raw);
    },
    [state],
  );

  const handleQuantityBlurClear = useCallback(
    (group: BranchGroup, option: BranchOption, raw: string) => {
      runQuantityBlurClear(state.current, group, option, raw);
    },
    [state],
  );

  const handleQuantityBlurCommit = useCallback(
    (group: BranchGroup, option: BranchOption, raw: string) => {
      runQuantityBlurCommit(state.current, option, raw);
    },
    [state],
  );

  return {
    handleSelect,
    handleDeselect,
    handleEscape,
    handlePromptAnswer,
    handleSetQuantityString,
    handleQuantityBlurClear,
    handleQuantityBlurCommit,
  };
}
