/**
 * @file derived step and summary models for useQuestionBoard.
 */
"use client";

import { filterVisibleSteps } from "@/contracts/calculator/flow";
import {
  buildMeasuresFromCommits,
  buildSummaryViewModel,
} from "@/contracts/calculator/summary";
import type { QuestionBoardWorkspaceStep } from "@/contracts/calculator/questionBoardViewModel";
import { useMemo } from "react";
import type { QuestionBoardRuntimeProps } from "./questionBoardRuntimeProps";
import type { useQuestionBoardWizardState } from "./useQuestionBoardWizardState";

type Wizard = ReturnType<typeof useQuestionBoardWizardState>;

function summaryModelFromWizard(
  props: QuestionBoardRuntimeProps,
  wizard: Wizard,
  visibleSteps: ReturnType<typeof filterVisibleSteps>,
) {
  return buildSummaryViewModel({
    branch: props.branch,
    visibleSteps,
    committed: wizard.committed,
    ...(wizard.screen === "step"
      ? { draftStepId: wizard.currentStepId, draft: wizard.draft }
      : {}),
    index: props.catalogIndex,
    labels: props.labels,
    ...(props.stairsRules !== undefined
      ? { stairsRules: props.stairsRules }
      : {}),
  });
}

/**
 * Builds visible steps, indices and summary view models from wizard state.
 *
 * @param props - Branch loader props.
 * @param wizard - Mutable wizard state.
 * @returns Derived models for handlers and organisms.
 */
export function useQuestionBoardDerived(
  props: QuestionBoardRuntimeProps,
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
    () => summaryModelFromWizard(props, wizard, visibleSteps),
    // WHY: whole `props` / `wizard` identities change each render and defeat memo (#94 E7).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- granular fields only
    [
      props.branch,
      props.catalogIndex,
      props.labels,
      props.stairsRules,
      visibleSteps,
      wizard.committed,
      wizard.screen,
      wizard.currentStepId,
      wizard.draft,
    ],
  );
  // WHY: committed steps only; a step's own draft never feeds its prefill (C4.5-8).
  const measures = useMemo(
    () =>
      buildMeasuresFromCommits({
        branch: props.branch,
        committed: wizard.committed,
      }),
    [props.branch, wizard.committed],
  );
  return {
    measures,
    currentStep,
    currentWorkspaceStep,
    visibleSteps,
    stepIndex,
    summaryViewModel,
  };
}
