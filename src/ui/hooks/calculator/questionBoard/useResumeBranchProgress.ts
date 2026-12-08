/**
 * @file post-mount resume hydration from Web Storage (SPEC C4.3-6).
 */
"use client";

import { quantityStringsFromAnswers } from "@/contracts/calculator/answers";
import {
  draftAnswersForStep,
  resolveResumeEntry,
  type QuestionBoardScreen,
} from "@/contracts/calculator/flow";
import { parseStoredProgress } from "@/contracts/calculator/persistence";
import type {
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";
import { type Dispatch, type SetStateAction, useEffect } from "react";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";

type ResumeSetters = {
  setCommitted: Dispatch<SetStateAction<CommittedAnswers>>;
  setSkippedToFinal: Dispatch<SetStateAction<boolean>>;
  setScreen: Dispatch<SetStateAction<QuestionBoardScreen>>;
  setCurrentStepId: Dispatch<SetStateAction<string>>;
  setDraft: Dispatch<SetStateAction<StepAnswers>>;
  setQuantityStrings: Dispatch<SetStateAction<Record<string, string>>>;
};

/**
 * Reads stored branch progress after mount and seeds wizard state.
 *
 * @param props - Branch loader props and storage adapter.
 * @param setters - State updaters owned by useQuestionBoardCore.
 */
export function useResumeBranchProgress(
  props: UseQuestionBoardProps,
  setters: ResumeSetters,
): void {
  useEffect(() => {
    const raw = props.storage.readProgress(props.branch.id);
    const snapshot = parseStoredProgress(raw, props.tariffVersion, Date.now());
    if (snapshot === undefined) {
      return;
    }
    setters.setCommitted(snapshot.committed);
    const resume = resolveResumeEntry({
      branch: props.branch,
      committed: snapshot.committed,
      ...(snapshot.skippedToFinal === true
        ? { skippedToFinal: true as const }
        : {}),
    });
    setters.setSkippedToFinal(snapshot.skippedToFinal === true);
    if (resume.screen === "final") {
      setters.setScreen("final");
    } else if (resume.stepId !== undefined) {
      setters.setCurrentStepId(resume.stepId);
      const nextDraft = draftAnswersForStep(snapshot.committed, resume.stepId);
      setters.setDraft(nextDraft);
      setters.setQuantityStrings(quantityStringsFromAnswers(nextDraft));
    }
    // WHY: setters are React useState dispatchers; listing them would not change behavior.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stable dispatchers
  }, [props.branch, props.storage, props.tariffVersion]);
}
