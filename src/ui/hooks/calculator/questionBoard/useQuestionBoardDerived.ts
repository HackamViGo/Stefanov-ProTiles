/**
 * @file derived step and summary models for useQuestionBoard.
 */
"use client";

import { filterVisibleSteps } from "@/contracts/calculator/flow";
import { buildSummaryViewModel } from "@/contracts/calculator/summary";
import type { QuestionBoardWorkspaceStep } from "@/contracts/calculator/questionBoardViewModel";
import { useMemo } from "react";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";
import type { useQuestionBoardWizardState } from "./useQuestionBoardWizardState";

type Wizard = ReturnType<typeof useQuestionBoardWizardState>;

/**
 * Builds visible steps, indices and summary view models from wizard state.
 *
 * @param props - Branch loader props.
 * @param wizard - Mutable wizard state.
 * @returns Derived models for handlers and organisms.
 */
export function useQuestionBoardDerived(
  props: UseQuestionBoardProps,
  wizard: Wizard,
) {
  const currentStep = props.branch.steps.find(
    (step) => step.id === wizard.currentStepId,
  );
  const currentWorkspaceStep: QuestionBoardWorkspaceStep | undefined =
    props.workspace.steps.find((step) => step.id === wizard.currentStepId);
  const visibleSteps = useMemo(
    () =>
      filterVisibleSteps(
        props.branch.steps,
        wizard.committed,
        wizard.screen === "step" ? wizard.currentStepId : undefined,
        wizard.screen === "step" ? wizard.draft : undefined,
      ),
    [
      props.branch.steps,
      wizard.committed,
      wizard.currentStepId,
      wizard.draft,
      wizard.screen,
    ],
  );
  const stepIndex = Math.max(
    0,
    visibleSteps.findIndex((step) => step.id === wizard.currentStepId),
  );
  const summaryViewModel = useMemo(
    () =>
      buildSummaryViewModel({
        branch: props.branch,
        visibleSteps,
        committed: wizard.committed,
        ...(wizard.screen === "step"
          ? { draftStepId: wizard.currentStepId, draft: wizard.draft }
          : {}),
        index: props.catalogIndex,
        labels: props.labels,
      }),
    [
      props.branch,
      props.catalogIndex,
      props.labels,
      visibleSteps,
      wizard.committed,
      wizard.currentStepId,
      wizard.draft,
      wizard.screen,
    ],
  );
  return {
    currentStep,
    currentWorkspaceStep,
    visibleSteps,
    stepIndex,
    summaryViewModel,
  };
}
