/**
 * @file collects estimate lines from flow steps and answers.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, OptionDefinition } from "./flow";
import type { CalculatorCatalog } from "./catalog";
import type { CalculatorDisplayLabels, EstimateLine } from "./estimateFlowTypes";
import {
  buildQuantityNote,
  materializeCatalogLine,
  resolveMultiplier,
} from "./estimateFlowMaterialize";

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

type StepCollectContext = Pick<
  CollectEstimateLinesInput,
  "catalog" | "labels" | "answers" | "measures"
> & {
  lines: EstimateLine[];
};

function pushInspectionEscapeLine(
  ctx: Pick<CollectEstimateLinesInput, "answers" | "labels"> & {
    lines: EstimateLine[];
  },
  step: FlowDefinition["steps"][number],
  stepIndex: number,
): void {
  const escape = step.escape;
  if (escape === undefined) {
    return;
  }
  if (!ctx.answers.escapes.includes(escape.id)) {
    return;
  }
  if (escape.effect !== "add_inspection_line") {
    return;
  }
  ctx.lines.push({
    id: escape.id,
    labelBg: escape.lineLabelBg,
    badge: "inspection",
    group: "after",
    priceLabelBg: ctx.labels.catalog.inspectionRequired,
    stepIndex,
  });
}

function tryPushCatalogOptionLine(
  ctx: StepCollectContext,
  option: OptionDefinition | undefined,
  stepIndex: number,
): void {
  if (option === undefined || option.catalogCode === undefined) {
    return;
  }
  const item = ctx.catalog.itemsByCode[option.catalogCode];
  if (item === undefined) {
    return;
  }
  const multiplier = resolveMultiplier(option, item, ctx.answers, ctx.measures);
  if (multiplier === null) {
    return;
  }
  const noteBg = buildQuantityNote(
    item.unit,
    multiplier,
    ctx.labels.units[item.unit],
  );
  const built = materializeCatalogLine(
    {
      id: option.id,
      labelBg: item.titleBg,
      ...(noteBg !== undefined ? { noteBg } : {}),
    },
    item,
    ctx.labels,
    multiplier,
  );
  ctx.lines.push({
    ...built.line,
    stepIndex,
    ...(built.amountMinor !== undefined
      ? { amountMinor: built.amountMinor }
      : {}),
  });
}

function pushSelectedCatalogLines(
  ctx: StepCollectContext,
  step: FlowDefinition["steps"][number],
  stepIndex: number,
): void {
  for (const group of step.groups) {
    for (const optionId of ctx.answers.selected[group.id] ?? []) {
      const option = group.options.find((entry) => entry.id === optionId);
      tryPushCatalogOptionLine(ctx, option, stepIndex);
    }
  }
}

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
    if (step === undefined) {
      continue;
    }
    pushInspectionEscapeLine(
      { lines, answers: input.answers, labels: input.labels },
      step,
      stepIndex,
    );
    pushSelectedCatalogLines(ctx, step, stepIndex);
  }

  lines.sort((left, right) => left.stepIndex - right.stepIndex);
  return lines;
}
