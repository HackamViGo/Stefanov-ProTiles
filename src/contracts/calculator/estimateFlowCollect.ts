/**
 * @file collects estimate lines from flow steps and answers.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition } from "./flow";
import { appendStairShapeSurchargeLines } from "./estimateFlowStairs";
import type { CalculatorCatalog } from "./catalog";
import type {
  CalculatorDisplayLabels,
  EstimateLine,
} from "./estimateFlowTypes";
import {
  pushInspectionEscapeLine,
  pushPromptYesLine,
  pushSelectedCatalogLines,
  type StepCollectContext,
} from "./estimateFlowCollectStep";
import { isStepVisible } from "./flowStepVisibility";

/** Inputs for collecting estimate lines across answered steps. */
export type CollectEstimateLinesInput = {
  /** Flow definition for the active branch. */
  flow: FlowDefinition;
  /** Pricing catalog for materialized lines. */
  catalog: CalculatorCatalog;
  /** Display labels for badges and units. */
  labels: CalculatorDisplayLabels;
  /** Current user selections. */
  answers: FlowAnswers;
  /** Numeric measures derived from quantities. */
  measures: Record<string, number>;
  /** Index of the last visited step. */
  lastStepIndex: number;
};

/**
 * Builds unsorted estimate lines up to the inclusive last step index.
 *
 * @param input - Flow, catalog, labels, answers, measures, and last step index.
 * @returns Estimate lines sorted by step index.
 */
export function collectEstimateLines(
  input: CollectEstimateLinesInput,
): EstimateLine[] {
  const lines: EstimateLine[] = [];
  const ctx: StepCollectContext = {
    catalog: input.catalog,
    labels: input.labels,
    answers: input.answers,
    measures: input.measures,
    lines,
  };

  for (let stepIndex = 0; stepIndex < input.flow.steps.length; stepIndex += 1) {
    if (stepIndex > input.lastStepIndex) {
      break;
    }
    const step = input.flow.steps[stepIndex];
    if (step === undefined || !isStepVisible(step, input.answers)) {
      continue;
    }
    pushInspectionEscapeLine(
      { lines, answers: input.answers, labels: input.labels },
      step,
      stepIndex,
    );
    pushPromptYesLine(
      { ...ctx, lastStepIndex: input.lastStepIndex },
      step,
      stepIndex,
    );
    pushSelectedCatalogLines(ctx, step, stepIndex);
  }

  appendStairShapeSurchargeLines({
    lines,
    flow: input.flow,
    answers: input.answers,
    catalog: input.catalog,
    labels: input.labels,
  });

  return lines.sort((left, right) => left.stepIndex - right.stepIndex);
}
