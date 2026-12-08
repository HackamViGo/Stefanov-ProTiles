/**
 * @file option pick, escape and prompt handlers for useQuestionBoard.
 */
"use client";

import {
  applyEscape,
  cleanQuantities,
  selectOption,
  setPromptAnswer,
} from "@/contracts/calculator/answers";
import type { BranchGroup, BranchOption } from "@/contracts/calculator/types";
import { useCallback } from "react";
import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";

type Core = ReturnType<typeof useQuestionBoardCore>;
type Commit = ReturnType<typeof useQuestionBoardCommit>;

/**
 * Select, escape and prompt handlers.
 *
 * @param core - Wizard state from useQuestionBoardCore.
 * @param commit - Commit helpers from useQuestionBoardCommit.
 * @returns Choice handlers.
 */
export function useQuestionBoardChoiceHandlers(core: Core, commit: Commit) {
  const handleSelect = useCallback(
    (group: BranchGroup, option: BranchOption) => {
      const currentStep = core.currentStep;
      if (currentStep === undefined) {
        return;
      }
      commit.clearAdvanceTimer();
      const next = selectOption({
        step: currentStep,
        group,
        option,
        prev: core.draft,
      });
      core.setDraft(next);
      commit.scheduleAutoAdvance(next);
    },
    [commit, core],
  );

  const handleEscape = useCallback(() => {
    const currentStep = core.currentStep;
    if (currentStep?.escape === undefined) {
      return;
    }
    commit.clearAdvanceTimer();
    const next = applyEscape(currentStep.escape, core.draft);
    core.setDraft(next);
    commit.scheduleAutoAdvance(next);
  }, [commit, core]);

  const handlePromptAnswer = useCallback(
    (choice: "yes" | "no") => {
      const currentStep = core.currentStep;
      const activePrompt = core.openPrompt;
      if (activePrompt == null || currentStep === undefined) {
        return;
      }
      const next = cleanQuantities(
        currentStep,
        setPromptAnswer({
          promptId: activePrompt.id,
          choice,
          prev: core.draft,
        }),
      );
      core.setOpenPrompt(null);
      core.setDraft(next);
      commit.commitAndAdvance(next);
    },
    [commit, core],
  );

  return { handleSelect, handleEscape, handlePromptAnswer };
}
