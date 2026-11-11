/**
 * @file collects estimate lines from flow steps and answers.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, OptionDefinition } from "./flow";
import { promptTriggeredByQuantities } from "./flowPrompt";
import { appendStairShapeSurchargeLines } from "./estimateFlowStairs";
import type { CalculatorCatalog } from "./catalog";
import type {
  CalculatorCatalogItem,
  CalculatorDisplayLabels,
  EstimateLine,
} from "./estimateFlowTypes";
import {
  buildQuantityNote,
  materializeCatalogLine,
  resolveMultiplier,
} from "./estimateFlowMaterialize";
import { materializePremiumCatalogLine } from "./estimateFlowTilePremium";
import { scaleAmountMinor } from "./applyLaborRateFactor";
import { resolveStepLaborRateFactor } from "./stepLaborRateFactor";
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

type StepCollectContext = Pick<
  CollectEstimateLinesInput,
  "catalog" | "labels" | "answers" | "measures"
> & {
  lines: EstimateLine[];
};

function pushPromptYesLine(
  ctx: StepCollectContext & Pick<CollectEstimateLinesInput, "lastStepIndex">,
  step: FlowDefinition["steps"][number],
  stepIndex: number,
): void {
  const prompt = step.prompt;
  if (prompt === undefined || stepIndex > ctx.lastStepIndex) {
    return;
  }
  if (ctx.answers.prompts[prompt.id] !== "yes") {
    return;
  }
  if (!promptTriggeredByQuantities(prompt, ctx.answers)) {
    return;
  }
  const item = ctx.catalog.itemsByCode[prompt.yesAddsLineOf];
  if (item === undefined) {
    return;
  }
  const built = materializeCatalogLine(
    {
      id: `prompt-${prompt.id}`,
      labelBg: item.titleBg,
    },
    item,
    ctx.labels,
    1,
  );
  ctx.lines.push({
    ...built.line,
    stepIndex,
    ...(built.amountMinor !== undefined
      ? { amountMinor: built.amountMinor }
      : {}),
  });
}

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

function pushAreaMissingInspectionLine(
  ctx: StepCollectContext,
  option: OptionDefinition,
  item: CalculatorCatalogItem,
  stepIndex: number,
): void {
  if (option.quantityFrom === undefined || item.unit !== "m2") {
    return;
  }
  if (
    item.laborPriceKind !== "priced" &&
    item.laborPriceKind !== "from_price"
  ) {
    return;
  }
  ctx.lines.push({
    id: option.id,
    labelBg: item.titleBg,
    badge: "inspection",
    group: "after",
    priceLabelBg: ctx.labels.catalog.inspectionRequired,
    stepIndex,
  });
}

type ResolvedCatalogLineInput = {
  ctx: StepCollectContext;
  option: OptionDefinition;
  item: CalculatorCatalogItem;
  multiplier: number;
  stepIndex: number;
  laborRateFactor: number;
};

function pushResolvedCatalogLine(input: ResolvedCatalogLineInput): void {
  const { ctx, option, item, multiplier, stepIndex, laborRateFactor } = input;
  let noteBg = buildQuantityNote(
    item.unit,
    multiplier,
    ctx.labels.units[item.unit],
  );
  if (
    noteBg === undefined &&
    item.unit === "fixed" &&
    option.measureId !== undefined &&
    ctx.measures[option.measureId] !== undefined
  ) {
    noteBg = `${String(ctx.measures[option.measureId])} ${ctx.labels.units.m2}`;
  }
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
  const amountMinor = scaleAmountMinor(built.amountMinor, laborRateFactor);
  ctx.lines.push({
    ...built.line,
    stepIndex,
    ...(amountMinor !== undefined ? { amountMinor } : {}),
  });
}

function tryPushCatalogOptionLine(
  ctx: StepCollectContext,
  option: OptionDefinition | undefined,
  stepIndex: number,
  laborRateFactor: number,
): void {
  if (option === undefined || option.catalogCode === undefined) {
    return;
  }
  const item = ctx.catalog.itemsByCode[option.catalogCode];
  if (item === undefined) {
    return;
  }
  if (option.baseCatalogCode !== undefined) {
    const premium = materializePremiumCatalogLine({
      option,
      catalog: ctx.catalog,
      labels: ctx.labels,
      measures: ctx.measures,
      stepIndex,
    });
    if (premium !== null) {
      ctx.lines.push(premium);
    }
    return;
  }
  const multiplier = resolveMultiplier(option, item, ctx.answers, {
    catalog: ctx.catalog,
    measures: ctx.measures,
  });
  if (multiplier === null) {
    pushAreaMissingInspectionLine(ctx, option, item, stepIndex);
    return;
  }
  pushResolvedCatalogLine({
    ctx,
    option,
    item,
    multiplier,
    stepIndex,
    laborRateFactor,
  });
}

function pushSelectedCatalogLines(
  ctx: StepCollectContext,
  step: FlowDefinition["steps"][number],
  stepIndex: number,
): void {
  const laborRateFactor = resolveStepLaborRateFactor(step, ctx.answers);
  for (const group of step.groups) {
    for (const optionId of ctx.answers.selected[group.id] ?? []) {
      const option = group.options.find((entry) => entry.id === optionId);
      tryPushCatalogOptionLine(ctx, option, stepIndex, laborRateFactor);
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
