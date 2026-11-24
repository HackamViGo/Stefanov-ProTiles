/**
 * @file per-step helpers for collecting estimate lines from flow answers.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, OptionDefinition } from "./flow";
import { promptTriggeredByQuantities } from "./flowPrompt";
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
import { formatPricedLineLabel } from "./estimateFlowPriceLabels";
import { resolveStepLaborRateFactor } from "./stepLaborRateFactor";

/** Mutable collection context while walking flow steps. */
export type StepCollectContext = {
  /** Pricing catalog for materialized lines. */
  catalog: CalculatorCatalog;
  /** Display labels for badges and units. */
  labels: CalculatorDisplayLabels;
  /** Current user selections. */
  answers: FlowAnswers;
  /** Numeric measures derived from quantities. */
  measures: Record<string, number>;
  /** Accumulated estimate lines for the active collect pass. */
  lines: EstimateLine[];
};

/**
 * Adds a catalog line when a quantity-linked prompt is answered yes.
 *
 * @param ctx - Shared collect context and last visited step index.
 * @param step - Flow step that may define a prompt.
 * @param stepIndex - Zero-based step index for sorting.
 */
export function pushPromptYesLine(
  ctx: StepCollectContext & { lastStepIndex: number },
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

/**
 * Adds an inspection escape line when the user selected that escape.
 *
 * @param ctx - Answers, labels, and the line accumulator.
 * @param step - Step that may define an escape.
 * @param stepIndex - Zero-based step index for sorting.
 */
export function pushInspectionEscapeLine(
  ctx: Pick<
    { answers: FlowAnswers; labels: CalculatorDisplayLabels },
    "answers" | "labels"
  > & {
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
  const effectiveUnitPriceMinor = scaleAmountMinor(
    item.amountMinor,
    laborRateFactor,
  );
  let noteBg = buildQuantityNote(
    item.unit,
    multiplier,
    ctx.labels.units[item.unit],
    effectiveUnitPriceMinor !== undefined
      ? { labels: ctx.labels, unitPriceMinor: effectiveUnitPriceMinor }
      : undefined,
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
    ...(amountMinor !== undefined
      ? { priceLabelBg: formatPricedLineLabel(item, ctx.labels, amountMinor) }
      : {}),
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

/**
 * Materializes catalog-backed options for every group on a flow step.
 *
 * @param ctx - Shared collect context.
 * @param step - Flow step with option groups.
 * @param stepIndex - Zero-based step index for sorting.
 */
export function pushSelectedCatalogLines(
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
