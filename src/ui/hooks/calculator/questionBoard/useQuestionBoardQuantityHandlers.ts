/**
 * @file quantity field handlers for useQuestionBoard.
 */
"use client";

import {
  deselectQuantityOptionOnBlur,
  parseQuantityInput,
  setQuantity,
} from "@/contracts/calculator/answers";
import type { BranchGroup, BranchOption } from "@/contracts/calculator/types";
import { useCallback } from "react";
import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";

type Core = ReturnType<typeof useQuestionBoardCore>;
type Commit = ReturnType<typeof useQuestionBoardCommit>;

/**
 * Quantity string and blur handlers.
 *
 * @param core - Wizard state from useQuestionBoardCore.
 * @param commit - Commit helpers from useQuestionBoardCommit.
 * @returns Quantity handlers.
 */
export function useQuestionBoardQuantityHandlers(core: Core, commit: Commit) {
  const handleSetQuantityString = useCallback(
    (group: BranchGroup, option: BranchOption, raw: string) => {
      const currentStep = core.currentStep;
      if (currentStep === undefined) {
        return;
      }
      commit.clearAdvanceTimer();
      core.setQuantityStrings((prev) => ({ ...prev, [option.id]: raw }));
      const next = setQuantity({
        step: currentStep,
        optionId: option.id,
        group,
        value: parseQuantityInput(raw),
        prev: core.draft,
      });
      core.setDraft(next);
      commit.scheduleAutoAdvance(next);
    },
    [commit, core],
  );

  const handleQuantityBlurClear = useCallback(
    (group: BranchGroup, option: BranchOption, raw: string) => {
      const currentStep = core.currentStep;
      if (currentStep === undefined) {
        return;
      }
      core.setDraft((prev) =>
        deselectQuantityOptionOnBlur({
          step: currentStep,
          group,
          option,
          raw,
          prev,
        }),
      );
      core.setQuantityStrings((strings) =>
        Object.fromEntries(
          Object.entries(strings).filter(([key]) => key !== option.id),
        ),
      );
    },
    [core],
  );

  return { handleSetQuantityString, handleQuantityBlurClear };
}
