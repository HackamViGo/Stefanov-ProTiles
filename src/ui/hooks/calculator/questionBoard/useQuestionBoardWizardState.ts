/**
 * @file mutable wizard state for useQuestionBoard.
 */
"use client";

import type { QuestionBoardScreen } from "@/contracts/calculator/flow";
import type {
  BranchStep,
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";
import { useState } from "react";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";
import { useResumeBranchProgress } from "./useResumeBranchProgress";

function freshDraft(): StepAnswers {
  return { selected: {}, quantities: {}, measures: {} };
}

/**
 * Holds committed answers, draft fields and UI flags for the active step.
 *
 * @param props - Branch loader props.
 * @returns Wizard state tuple.
 */
export function useQuestionBoardWizardState(props: UseQuestionBoardProps) {
  const [committed, setCommitted] = useState<CommittedAnswers>({});
  const [draft, setDraft] = useState<StepAnswers>(freshDraft);
  const [currentStepId, setCurrentStepId] = useState(
    () => props.branch.steps[0]?.id ?? "",
  );
  const [screen, setScreen] = useState<QuestionBoardScreen>("step");
  const [quantityStrings, setQuantityStrings] = useState<
    Record<string, string>
  >({});
  const [attemptedAdvance, setAttemptedAdvance] = useState(false);
  const [dismissedNudges, setDismissedNudges] = useState<Record<string, true>>(
    {},
  );
  const [activeNudgeGroupId, setActiveNudgeGroupId] = useState<
    string | undefined
  >();
  const [openPrompt, setOpenPrompt] = useState<BranchStep["prompt"] | null>(
    null,
  );
  const [skippedToFinal, setSkippedToFinal] = useState(false);

  useResumeBranchProgress(props, {
    setCommitted,
    setSkippedToFinal,
    setScreen,
    setCurrentStepId,
    setDraft,
    setQuantityStrings,
  });

  return {
    committed,
    setCommitted,
    draft,
    setDraft,
    currentStepId,
    setCurrentStepId,
    screen,
    setScreen,
    quantityStrings,
    setQuantityStrings,
    attemptedAdvance,
    setAttemptedAdvance,
    dismissedNudges,
    setDismissedNudges,
    activeNudgeGroupId,
    setActiveNudgeGroupId,
    openPrompt,
    setOpenPrompt,
    skippedToFinal,
    setSkippedToFinal,
  };
}
