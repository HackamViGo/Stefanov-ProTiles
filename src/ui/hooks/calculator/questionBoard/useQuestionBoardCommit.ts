/**
 * @file step commit, continue and auto-advance for useQuestionBoard.
 */
"use client";

import { followPrefilledQuantities } from "@/contracts/calculator/answers";
import {
  resolveStateAfterForwardCommit,
  stepCommitsToFinal,
} from "@/contracts/calculator/flow";
import { buildSnapshot } from "@/contracts/calculator/persistence";
import { buildMeasuresFromCommits } from "@/contracts/calculator/summary";
import type {
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";
import { useCallback } from "react";
import { useQuestionBoardAutoAdvance } from "./useQuestionBoardAutoAdvance";
import { useQuestionBoardStepTransition } from "./useQuestionBoardStepTransition";
import { useQuestionBoardTryContinue } from "./useQuestionBoardTryContinue";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";
import type { QuestionBoardRuntimeProps } from "./questionBoardRuntimeProps";

type Core = ReturnType<typeof useQuestionBoardCore>;

/**
 * Builds the progress snapshot for one step commit and moves later unedited
 * prefilled values to their measure (SPEC C4.5-8).
 */
function buildFollowedSnapshot(input: {
  branch: QuestionBoardRuntimeProps["branch"];
  tariffVersion: string;
  committed: CommittedAnswers;
  stepId: string;
  cleaned: StepAnswers;
  skippedToFinal: boolean;
}) {
  const { branch, stepId, cleaned } = input;
  const withCommit = { ...input.committed, [stepId]: cleaned };
  const followed = followPrefilledQuantities(
    branch.steps,
    withCommit,
    buildMeasuresFromCommits({ branch, committed: withCommit }),
  );
  return buildSnapshot({
    tariffVersion: input.tariffVersion,
    savedAt: Date.now(),
    priorCommitted: followed,
    commitStepId: stepId,
    stepAnswers: followed[stepId] ?? cleaned,
    ...(input.skippedToFinal ? { skippedToFinal: true as const } : {}),
  });
}

/**
 * Commit, continue and delayed auto-advance handlers.
 *
 * @param props - Hook props from the branch template.
 * @param core - State slice from useQuestionBoardCore.
 * @returns Commit and navigation handlers.
 */
export function useQuestionBoardCommit(
  props: QuestionBoardRuntimeProps,
  core: Core,
) {
  const applyStepTransition = useQuestionBoardStepTransition(core);

  const commitAndAdvance = useCallback(
    (cleaned: StepAnswers) => {
      const currentStep = core.currentStep;
      if (currentStep === undefined) {
        return;
      }
      const nextSkipped =
        core.skippedToFinal || stepCommitsToFinal(currentStep, cleaned);
      const snapshot = buildFollowedSnapshot({
        branch: props.branch,
        tariffVersion: props.tariffVersion,
        committed: core.committed,
        stepId: currentStep.id,
        cleaned,
        skippedToFinal: nextSkipped,
      });
      core.setCommitted(snapshot.committed);
      core.setSkippedToFinal(nextSkipped);
      props.storage.writeProgress(props.branch.id, JSON.stringify(snapshot));
      const nextState = resolveStateAfterForwardCommit({
        branch: props.branch,
        committed: snapshot.committed,
        commitStep: currentStep,
        skippedToFinal: nextSkipped,
      });
      applyStepTransition(
        nextState.stepId,
        nextState.screen,
        snapshot.committed,
      );
    },
    [
      applyStepTransition,
      core,
      props.branch,
      props.storage,
      props.tariffVersion,
    ],
  );

  const { clearAdvanceTimer, scheduleAutoAdvance } =
    useQuestionBoardAutoAdvance(core, commitAndAdvance);
  const tryContinue = useQuestionBoardTryContinue(core, commitAndAdvance);

  return {
    commitAndAdvance,
    tryContinue,
    scheduleAutoAdvance,
    applyStepTransition,
    clearAdvanceTimer,
  };
}
