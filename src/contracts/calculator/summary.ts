/**
 * @file live and final summary helpers (SPEC §7–8).
 */

import { formatFromPrefixedEur } from "../pricing/buildPriceLabel";
import type { CatalogItem } from "../pricing/catalogSchema";
import type { PricingDisplayLabels } from "../pricing/displayLabelsSchema";
import { formatMinorEur } from "../pricing/formatMinorEur";
import { resolveBadge, type ResolvedBadge } from "../pricing/resolveBadge";
import {
  buildQuantityNote,
  fillCountTemplate,
  pricedCatalogItem,
  resolveLineLabel,
  type CatalogIndex,
} from "./catalog";
import {
  followPrefilledQuantities,
  mergeCommittedDraftAnswers,
  promptTriggeredByQuantities,
} from "./answers";
import { filterVisibleSteps } from "./flow";
import type { StairsPricingRules } from "../pricing/catalogSchema";
import type {
  BranchDocument,
  BranchEscape,
  BranchGroup,
  BranchOption,
  BranchStep,
  CommittedAnswers,
  StepAnswers,
} from "./types";

/** Summary line badge shown on SummaryBoard rows. */
type SummaryLineBadge = ResolvedBadge;

/** One materialized summary line before layout partitioning. */
export type SummaryLine = {
  /** Primary line title. */
  label: string;
  /** Optional quantity or unit breakdown. */
  note?: string;
  /** Formatted amount when the row shows a number (SPEC C8-3). */
  amount?: string;
  /** Badge copy when the row has no price. */
  badge?: SummaryLineBadge;
  /** Rounded cents when the row counts toward the total. */
  roundedMinor?: number;
  /** Whether this row contributes to `computeTotal`. */
  countsTowardTotal: boolean;
  /** True when the line comes from a `basePackage` group (SPEC C8-14). */
  fromBasePackageGroup?: boolean;
};

/** Partitioned lines for final layout. */
export type PartitionedSummaryLines = {
  /** Priced counting lines and package gifts (no badge). */
  counting: SummaryLine[];
  /** Rows with included-in-package badge. */
  included: SummaryLine[];
  /** Rows that need inspection or quotation. */
  afterVisit: SummaryLine[];
};

/** Total row for SummaryBoard and the hand-off payload. */
export type SummaryTotal = {
  /** Total label copy from branch JSON. */
  label: string;
  /** Formatted total value, or empty-state copy. */
  value: string;
};

/** View model consumed by SummaryBoard and persistence. */
export type SummaryViewModel = {
  /** Lines in step order for live mode. */
  lines: SummaryLine[];
  /** Partitioned groups for final mode. */
  partitioned: PartitionedSummaryLines;
  /** Total row. */
  total: SummaryTotal;
};

/**
 * Resolves the quantity multiplier for one catalog row (SPEC C8-1).
 *
 * @param input - Catalog row, option and step answers.
 * @returns Multiplier applied in {@link materializeLine} only.
 */
/**
 * Billable linear meters for stair tread lines (SPEC C8-8).
 */
function stairTreadBillableLinearMeters(
  treadCount: number,
  treadWidth: number | undefined,
  rules: StairsPricingRules,
): number {
  if (treadCount <= 0) {
    return 0;
  }
  if (treadWidth === undefined || treadWidth <= 0) {
    return 0;
  }
  const billableWidth = Math.max(
    treadWidth,
    rules.minimumBillableMetersPerTread,
  );
  return treadCount * billableWidth;
}

function usesStairTreadBilling(
  rules: StairsPricingRules | undefined,
  item: CatalogItem,
  option: BranchOption,
): rules is StairsPricingRules {
  return (
    rules !== undefined &&
    option.quantityFrom === "treadCount" &&
    item.unit === "linear_m" &&
    option.catalogCode !== undefined
  );
}

/**
 * Resolves per-unit catalog cents for one option row (SPEC C8-1, C8-9).
 *
 * @param input - Branch option, its catalog row and index for base lookups.
 * @returns Unit minor amount, or undefined when the row has no numeric price.
 * @throws When baseCatalogCode references a missing or unpriced catalog row.
 */
export function effectiveCatalogUnitMinor(input: {
  option: BranchOption;
  item: CatalogItem;
  index: CatalogIndex;
}): number | undefined {
  const priced = pricedCatalogItem(input.item);
  if (priced === undefined) {
    return undefined;
  }
  if (input.option.baseCatalogCode === undefined) {
    return priced.amountMinor;
  }
  const baseCode = input.option.baseCatalogCode;
  const baseItem = input.index[baseCode];
  if (baseItem === undefined) {
    throw new Error(
      `option ${input.option.id}: baseCatalogCode ${baseCode} is missing from the catalog`,
    );
  }
  const basePriced = pricedCatalogItem(baseItem);
  if (basePriced === undefined) {
    throw new Error(
      `option ${input.option.id}: baseCatalogCode ${baseCode} is not a priced catalog row`,
    );
  }
  return priced.amountMinor - basePriced.amountMinor;
}

function inspectionRequiredSummaryLine(input: {
  label: string;
  labels: PricingDisplayLabels;
}): SummaryLine {
  return {
    label: input.label,
    badge: {
      variant: "inspection",
      label: input.labels.catalog.inspectionRequired,
    },
    countsTowardTotal: false,
  };
}

/**
 * Builds a follow-up inspection line when area is missing (SPEC C5-1).
 *
 * @param input - Option, label and display labels.
 * @returns Badge row when a priced row cannot resolve a multiplier.
 */
export function missingAreaInspectionLine(input: {
  option: BranchOption;
  label: string;
  labels: PricingDisplayLabels;
  item?: CatalogItem;
}): SummaryLine | undefined {
  if (input.option.catalogCode === undefined) {
    return undefined;
  }
  if (input.option.kind === "quantity") {
    return undefined;
  }
  if (input.option.quantityFrom === "area") {
    return inspectionRequiredSummaryLine(input);
  }
  if (input.item === undefined) {
    return undefined;
  }
  if (
    input.option.quantityFrom === undefined &&
    (input.item.unit === "m2" || input.item.unit === "linear_m")
  ) {
    return inspectionRequiredSummaryLine(input);
  }
  if (input.option.quantityFrom !== undefined) {
    return inspectionRequiredSummaryLine(input);
  }
  return undefined;
}

function multiplierForUnitWithoutQuantitySource(input: {
  item: CatalogItem;
  option: BranchOption;
}): number {
  if (
    input.option.catalogCode === undefined ||
    input.option.quantityFrom !== undefined
  ) {
    return 1;
  }
  if (input.item.unit === "m2" || input.item.unit === "linear_m") {
    return 0;
  }
  return 1;
}

/**
 * Resolves quantity multiplier for one summary line (SPEC C4.1-4, C8-8).
 *
 * @param input Catalog row, option, answers and optional cross-step measures.
 * @returns Non-negative multiplier, or zero when the line cannot count.
 */
export function resolveMultiplier(input: {
  item: CatalogItem;
  option: BranchOption;
  answers: StepAnswers;
  measures?: Record<string, number>;
  stairsRules?: StairsPricingRules;
}): number {
  const measures = input.measures ?? input.answers.measures;
  if (input.item.unit === "fixed") {
    return 1;
  }
  if (input.option.quantityFrom !== undefined) {
    const measured = measures[input.option.quantityFrom];
    if (measured === undefined || measured <= 0) {
      return 0;
    }
    if (usesStairTreadBilling(input.stairsRules, input.item, input.option)) {
      const billable = stairTreadBillableLinearMeters(
        measured,
        measures["treadWidth"],
        input.stairsRules,
      );
      return billable > 0 ? billable : 0;
    }
    return measured;
  }
  if (input.option.kind === "quantity") {
    return input.answers.quantities[input.option.id] ?? 0;
  }
  return multiplierForUnitWithoutQuantitySource(input);
}

function formatLineAmount(
  item: CatalogItem & { amountMinor: number },
  roundedMinor: number,
  labels: PricingDisplayLabels,
): string {
  if (item.laborPriceKind === "from_price" || item.unit === "fixed") {
    return formatFromPrefixedEur(roundedMinor, labels);
  }
  return formatMinorEur(roundedMinor);
}

function materializeCountingPricedLine(input: {
  label: string;
  priced: CatalogItem & { amountMinor: number };
  unitMinor: number;
  multiplier: number;
  labels: PricingDisplayLabels;
}): SummaryLine | undefined {
  const pricedForLine: CatalogItem & { amountMinor: number } = {
    ...input.priced,
    amountMinor: input.unitMinor,
  };
  const roundedMinor = Math.round(input.unitMinor * input.multiplier);
  if (roundedMinor <= 0) {
    return undefined;
  }
  const note = buildQuantityNote({
    item: pricedForLine,
    quantity: input.multiplier,
    labels: input.labels,
  });
  const line: SummaryLine = {
    label: input.label,
    amount: formatLineAmount(pricedForLine, roundedMinor, input.labels),
    roundedMinor,
    countsTowardTotal: true,
  };
  if (note !== undefined) {
    line.note = note;
  }
  return line;
}

/**
 * Materializes one summary line; catalog price is multiplied here only (SPEC C8-1, C8-10).
 *
 * @param input - Catalog row, option, answers and labels.
 * @returns Summary line or undefined when the option is not priced yet.
 */
export function materializeLine(input: {
  item: CatalogItem;
  option: BranchOption;
  answers: StepAnswers;
  measures?: Record<string, number>;
  stairsRules?: StairsPricingRules;
  index: CatalogIndex;
  labels: PricingDisplayLabels;
}): SummaryLine | undefined {
  const label = resolveLineLabel(input.option, input.index);
  const measures = input.measures ?? input.answers.measures;
  const badge = resolveBadge(input.item, input.labels);
  if (badge !== null) {
    return { label, badge, countsTowardTotal: false };
  }
  const priced = pricedCatalogItem(input.item);
  if (priced === undefined) {
    return undefined;
  }
  const unitMinor = effectiveCatalogUnitMinor({
    option: input.option,
    item: input.item,
    index: input.index,
  });
  if (unitMinor === undefined) {
    return undefined;
  }
  const multiplier = resolveMultiplier({
    item: input.item,
    option: input.option,
    answers: input.answers,
    measures,
    ...(input.stairsRules !== undefined
      ? { stairsRules: input.stairsRules }
      : {}),
  });
  if (multiplier <= 0) {
    return missingAreaInspectionLine({
      option: input.option,
      item: input.item,
      label,
      labels: input.labels,
    });
  }
  return materializeCountingPricedLine({
    label,
    priced,
    unitMinor,
    multiplier,
    labels: input.labels,
  });
}

function inspectionEscapeLine(
  escape: BranchEscape,
  labels: PricingDisplayLabels,
): SummaryLine {
  return {
    label: escape.lineLabelBg,
    badge: {
      variant: "inspection",
      label: labels.catalog.inspectionRequired,
    },
    countsTowardTotal: false,
  };
}

function selectedOptions(
  step: BranchStep,
  answers: StepAnswers,
): { option: BranchOption; group: BranchStep["groups"][number] }[] {
  const picked: {
    option: BranchOption;
    group: BranchStep["groups"][number];
  }[] = [];
  for (const group of step.groups) {
    for (const optionId of answers.selected[group.id] ?? []) {
      const option = group.options.find((entry) => entry.id === optionId);
      if (option !== undefined) {
        picked.push({ option, group });
      }
    }
  }
  return picked;
}

function promptInspectionLine(input: {
  step: BranchStep;
  answers: StepAnswers;
  measures: Record<string, number>;
  stairsRules?: StairsPricingRules;
  index: CatalogIndex;
  labels: PricingDisplayLabels;
}): SummaryLine | undefined {
  const prompt = input.step.prompt;
  if (prompt === undefined) {
    return undefined;
  }
  if (input.answers.prompts?.[prompt.id] !== "yes") {
    return undefined;
  }
  if (!promptTriggeredByQuantities(prompt, input.answers)) {
    return undefined;
  }
  const item = input.index[prompt.yesAddsLineOf];
  if (item === undefined) {
    return undefined;
  }
  return materializeLine({
    item,
    option: {
      id: `prompt-${prompt.id}`,
      kind: "choice",
      catalogCode: prompt.yesAddsLineOf,
    },
    answers: input.answers,
    measures: input.measures,
    ...(input.stairsRules !== undefined
      ? { stairsRules: input.stairsRules }
      : {}),
    index: input.index,
    labels: input.labels,
  });
}

function tileOrStoneLayingLines(lines: SummaryLine[]): SummaryLine[] {
  return lines.filter(
    (line) =>
      line.countsTowardTotal &&
      line.roundedMinor !== undefined &&
      line.roundedMinor > 0,
  );
}

function patternSurchargeLine(input: {
  step: BranchStep;
  answers: StepAnswers;
  stepLines: SummaryLine[];
  labels: PricingDisplayLabels;
}): SummaryLine | undefined {
  let percent: number | undefined;
  let label: string | undefined;
  for (const group of input.step.groups) {
    for (const optionId of input.answers.selected[group.id] ?? []) {
      const option = group.options.find((entry) => entry.id === optionId);
      if (option?.surchargePercent !== undefined) {
        percent = option.surchargePercent;
        label = option.titleBg ?? option.id;
      }
    }
  }
  if (percent === undefined || label === undefined) {
    return undefined;
  }
  const baseLines = tileOrStoneLayingLines(input.stepLines);
  const baseMinor = baseLines.reduce(
    (sum, line) => sum + (line.roundedMinor ?? 0),
    0,
  );
  if (baseMinor <= 0) {
    return undefined;
  }
  const roundedMinor = Math.round((baseMinor * percent) / 100);
  if (roundedMinor <= 0) {
    return undefined;
  }
  return {
    label,
    amount: formatMinorEur(roundedMinor),
    roundedMinor,
    countsTowardTotal: true,
  };
}

function selectedOptionInBranch(
  branch: BranchDocument,
  answersByStep: Record<string, StepAnswers>,
  matches: (option: BranchOption) => boolean,
): BranchOption | undefined {
  for (const step of branch.steps) {
    const answers = answersByStep[step.id];
    if (answers === undefined) {
      continue;
    }
    for (const { option } of selectedOptions(step, answers)) {
      if (matches(option)) {
        return option;
      }
    }
  }
  return undefined;
}

function selectedStairTreadOption(
  branch: BranchDocument,
  answersByStep: Record<string, StepAnswers>,
): BranchOption | undefined {
  return selectedOptionInBranch(
    branch,
    answersByStep,
    (option) =>
      option.catalogCode !== undefined && option.quantityFrom === "treadCount",
  );
}

function stairTreadSummaryLine(input: {
  lines: SummaryLine[];
  treadOption: BranchOption;
  index: CatalogIndex;
}): SummaryLine | undefined {
  const label = resolveLineLabel(input.treadOption, input.index);
  return input.lines.find(
    (line) =>
      line.countsTowardTotal &&
      line.roundedMinor !== undefined &&
      line.roundedMinor > 0 &&
      line.label === label,
  );
}

function selectedShapeSurchargeOption(
  branch: BranchDocument,
  answersByStep: Record<string, StepAnswers>,
): BranchOption | undefined {
  return selectedOptionInBranch(
    branch,
    answersByStep,
    (option) => option.surchargePercent !== undefined,
  );
}

function stairShapeSurchargeLine(input: {
  branch: BranchDocument;
  answersByStep: Record<string, StepAnswers>;
  lines: SummaryLine[];
  index: CatalogIndex;
}): SummaryLine | undefined {
  const treadOption = selectedStairTreadOption(
    input.branch,
    input.answersByStep,
  );
  if (treadOption === undefined) {
    return undefined;
  }
  const treadLine = stairTreadSummaryLine({
    lines: input.lines,
    treadOption,
    index: input.index,
  });
  const baseMinor = treadLine?.roundedMinor;
  if (baseMinor === undefined || baseMinor <= 0) {
    return undefined;
  }
  const shapeOption = selectedShapeSurchargeOption(
    input.branch,
    input.answersByStep,
  );
  if (shapeOption === undefined) {
    return undefined;
  }
  const percent = shapeOption.surchargePercent;
  if (percent === undefined || percent <= 0) {
    return undefined;
  }
  const roundedMinor = Math.round((baseMinor * percent) / 100);
  if (roundedMinor <= 0) {
    return undefined;
  }
  const label = shapeOption.titleBg ?? shapeOption.id;
  return {
    label,
    amount: formatMinorEur(roundedMinor),
    roundedMinor,
    countsTowardTotal: true,
  };
}

function appendStairShapeSurchargeLines(input: {
  lines: SummaryLine[];
  branch: BranchDocument;
  answersByStep: Record<string, StepAnswers>;
  index: CatalogIndex;
}): void {
  const surcharge = stairShapeSurchargeLine(input);
  if (surcharge !== undefined) {
    input.lines.push(surcharge);
  }
}

function catalogLinesForStep(input: {
  step: BranchStep;
  answers: StepAnswers;
  measures: Record<string, number>;
  stairsRules?: StairsPricingRules;
  index: CatalogIndex;
  labels: PricingDisplayLabels;
}): SummaryLine[] {
  const lines: SummaryLine[] = [];
  for (const { option, group } of selectedOptions(input.step, input.answers)) {
    if (option.catalogCode === undefined) {
      continue;
    }
    const item = input.index[option.catalogCode];
    if (item === undefined) {
      continue;
    }
    const line = materializeLine({
      item,
      option,
      answers: input.answers,
      measures: input.measures,
      ...(input.stairsRules !== undefined
        ? { stairsRules: input.stairsRules }
        : {}),
      index: input.index,
      labels: input.labels,
    });
    if (line !== undefined) {
      lines.push({
        ...line,
        fromBasePackageGroup: group.basePackage === true,
      });
    }
  }
  return lines;
}

/**
 * Collects materialized lines for one step (SPEC C4.1-3, C4.1-4).
 *
 * @param input - Step, answers, catalog index and labels.
 * @returns Lines for the step in group order.
 */
export function collectStepLines(input: {
  step: BranchStep;
  answers: StepAnswers;
  measures?: Record<string, number>;
  stairsRules?: StairsPricingRules;
  index: CatalogIndex;
  labels: PricingDisplayLabels;
}): SummaryLine[] {
  const measures = input.measures ?? input.answers.measures;
  const escape = input.step.escape;
  const escapeActive =
    input.answers.escapeId !== undefined &&
    escape !== undefined &&
    escape.id === input.answers.escapeId;

  const lines = catalogLinesForStep({ ...input, measures });
  if (
    escapeActive &&
    escape.effect === "add_inspection_line" &&
    lines.length === 0
  ) {
    return [inspectionEscapeLine(escape, input.labels)];
  }
  const promptLine = promptInspectionLine({ ...input, measures });
  if (promptLine !== undefined) {
    lines.push(promptLine);
  }
  const surcharge = patternSurchargeLine({
    step: input.step,
    answers: input.answers,
    stepLines: lines,
    labels: input.labels,
  });
  if (surcharge !== undefined) {
    lines.push(surcharge);
  }
  return lines;
}

/**
 * Splits lines into final SummaryBoard groups (SPEC C8-5).
 *
 * `complimentary_labor` gift rows land in `included` with package rows.
 *
 * @param lines - Materialized lines in display order.
 * @returns Counting, included and after-visit buckets.
 */
export function partitionLines(lines: SummaryLine[]): PartitionedSummaryLines {
  const counting: SummaryLine[] = [];
  const included: SummaryLine[] = [];
  const afterVisit: SummaryLine[] = [];

  for (const line of lines) {
    if (line.badge === undefined) {
      counting.push(line);
      continue;
    }
    switch (line.badge.variant) {
      case "included":
      case "gift":
        included.push(line);
        break;
      case "inspection":
      case "quotation":
        afterVisit.push(line);
        break;
    }
  }

  return { counting, included, afterVisit };
}

/** Max visible live lines before “+N more” (SPEC C9.1-5). */
const SUMMARY_COLLAPSE_THRESHOLD = 6;

/**
 * Slices summary lines when the live list is collapsed on mobile.
 *
 * @param lines - Summary lines in step order.
 * @param expanded - Visitor expanded the full list.
 * @param isFinal - Final screen shows every line.
 * @returns Visible lines and hidden count.
 */
export function visibleSummaryLines(
  lines: SummaryLine[],
  expanded: boolean,
  isFinal: boolean,
): { lines: SummaryLine[]; hiddenCount: number } {
  if (isFinal || expanded || lines.length <= SUMMARY_COLLAPSE_THRESHOLD) {
    return { lines, hiddenCount: 0 };
  }
  const shown = SUMMARY_COLLAPSE_THRESHOLD - 1;
  return {
    lines: lines.slice(0, shown),
    hiddenCount: lines.length - shown,
  };
}

function hasAnySelection(answersByStep: Record<string, StepAnswers>): boolean {
  for (const answers of Object.values(answersByStep)) {
    if (answers.escapeId !== undefined) {
      return true;
    }
    for (const optionIds of Object.values(answers.selected)) {
      if (optionIds.length > 0) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Sums rounded counting lines and formats the total (SPEC C8-10, C8-15).
 *
 * @param lines - Lines with optional `roundedMinor`.
 * @param input - Label copy, empty states and display labels.
 * @returns Total row for SummaryBoard.
 */
export function computeTotal(
  lines: SummaryLine[],
  input: {
    totalLabelBg: string;
    emptyTotalBg: string;
    noCountingTotalBg: string;
    hasAnySelection: boolean;
    labels: PricingDisplayLabels;
  },
): SummaryTotal {
  const counting = lines.filter(
    (line) => line.countsTowardTotal && line.roundedMinor !== undefined,
  );
  if (counting.length === 0) {
    return {
      label: input.totalLabelBg,
      value: input.hasAnySelection
        ? input.noCountingTotalBg
        : input.emptyTotalBg,
    };
  }
  const sumMinor = counting.reduce(
    (total, line) => total + (line.roundedMinor ?? 0),
    0,
  );
  const onlyBasePackageLine =
    counting.length === 1 && counting[0]?.fromBasePackageGroup === true;
  const value = onlyBasePackageLine
    ? formatFromPrefixedEur(sumMinor, input.labels)
    : formatMinorEur(sumMinor);
  return { label: input.totalLabelBg, value };
}

/**
 * Builds the summary view model for live or final SummaryBoard (SPEC C4.2-3, C4.2-7).
 *
 * @param input - Branch, visible steps, commits, optional draft and catalog.
 * @returns Lines, partitions and total.
 */
export function buildSummaryViewModel(input: {
  branch: BranchDocument;
  visibleSteps: BranchStep[];
  committed: CommittedAnswers;
  draftStepId?: string;
  draft?: StepAnswers;
  index: CatalogIndex;
  labels: PricingDisplayLabels;
  stairsRules?: StairsPricingRules;
}): SummaryViewModel {
  const merged = mergeCommittedDraftAnswers(input);
  const measures = buildMeasuresFromCommits({
    branch: input.branch,
    committed: input.committed,
    ...(input.draftStepId !== undefined && input.draft !== undefined
      ? { draftStepId: input.draftStepId, draft: input.draft }
      : {}),
  });
  // WHY: an unedited prefilled quantity follows its measure (SPEC C4.5-8).
  const answersByStep = followPrefilledQuantities(
    input.branch.steps,
    merged,
    measures,
  );

  const lines: SummaryLine[] = [];
  for (const step of input.visibleSteps) {
    const answers = answersByStep[step.id];
    if (answers === undefined) {
      continue;
    }
    lines.push(
      ...collectStepLines({
        step,
        answers,
        measures,
        ...(input.stairsRules !== undefined
          ? { stairsRules: input.stairsRules }
          : {}),
        index: input.index,
        labels: input.labels,
      }),
    );
  }

  if (input.stairsRules !== undefined) {
    appendStairShapeSurchargeLines({
      lines,
      branch: input.branch,
      answersByStep,
      index: input.index,
    });
  }

  const partitioned = partitionLines(lines);
  const total = computeTotal(lines, {
    totalLabelBg: input.branch.finalBg.totalLabelBg,
    emptyTotalBg: input.branch.offerBarEmptyTotalBg,
    noCountingTotalBg: input.branch.noCountingTotalBg,
    hasAnySelection: hasAnySelection(answersByStep),
    labels: input.labels,
  });

  return { lines, partitioned, total };
}

/**
 * Filled final SummaryBoard group headings for mobile accordions.
 *
 * @param branch - Branch copy for toggle templates.
 * @param includedCount - Counting plus included lines.
 * @param afterCount - After-visit lines.
 * @returns Accordion labels with counts.
 */
export function summaryBoardFinalGroupLabels(
  branch: BranchDocument,
  includedCount: number,
  afterCount: number,
): { included: string; after: string } {
  return {
    included: fillCountTemplate(
      branch.finalLayout.includedToggleBg,
      includedCount,
    ),
    after: fillCountTemplate(branch.finalLayout.afterToggleBg, afterCount),
  };
}

function measureBlockedByStepEscape(
  step: BranchStep,
  answers: StepAnswers,
): boolean {
  const escape = step.escape;
  if (escape === undefined || escape.effect !== "add_inspection_line") {
    return false;
  }
  return answers.escapeId === escape.id;
}

function measureFromQuantityOption(
  option: BranchOption,
  answers: StepAnswers,
): [measureId: string, value: number] | undefined {
  if (option.measureId === undefined) {
    return undefined;
  }
  let value = answers.quantities[option.id];
  if (typeof value !== "number" || value <= 0) {
    return undefined;
  }
  if (option.unit === "cm") {
    value /= 100;
  }
  return [option.measureId, value];
}

function measureFromSelectedChoice(
  step: BranchStep,
  group: BranchGroup,
  option: BranchOption,
  answers: StepAnswers,
): [measureId: string, value: number] | undefined {
  if (option.measureId === undefined || option.measureValue === undefined) {
    return undefined;
  }
  if (option.kind !== "choice") {
    return undefined;
  }
  const selected = answers.selected[group.id] ?? [];
  if (!selected.includes(option.id)) {
    return undefined;
  }
  if (measureBlockedByStepEscape(step, answers)) {
    return undefined;
  }
  let value = option.measureValue;
  if (option.unit === "cm") {
    value /= 100;
  }
  return [option.measureId, value];
}

function applyMeasureEntry(
  measures: Record<string, number>,
  entry: [measureId: string, value: number] | undefined,
): void {
  if (entry !== undefined) {
    measures[entry[0]] = entry[1];
  }
}

function applyTileFormatAreaMeasure(
  steps: BranchStep[],
  answersByStep: Record<string, StepAnswers>,
  measures: Record<string, number>,
): void {
  for (const step of steps) {
    const answers = answersByStep[step.id];
    if (answers === undefined) {
      continue;
    }
    const group = step.groups.find((entry) => entry.id === "tileFormat");
    if (group === undefined) {
      continue;
    }
    for (const optionId of answers.selected[group.id] ?? []) {
      const quantity = answers.quantities[optionId];
      const option = group.options.find((entry) => entry.id === optionId);
      if (
        option?.kind === "quantity" &&
        quantity !== undefined &&
        quantity > 0
      ) {
        measures["area"] = quantity;
        return;
      }
    }
  }
}

function buildMeasures(input: {
  branch: BranchDocument;
  visibleSteps: BranchStep[];
  answersByStep: Record<string, StepAnswers>;
}): Record<string, number> {
  const measures: Record<string, number> = {};
  for (const step of input.visibleSteps) {
    const answers = input.answersByStep[step.id];
    if (answers === undefined) {
      continue;
    }
    for (const group of step.groups) {
      for (const option of group.options) {
        applyMeasureEntry(
          measures,
          measureFromQuantityOption(option, answers) ??
            measureFromSelectedChoice(step, group, option, answers),
        );
      }
    }
    for (const [measureId, value] of Object.entries(answers.measures)) {
      if (value > 0) {
        measures[measureId] = value;
      }
    }
  }
  applyTileFormatAreaMeasure(input.visibleSteps, input.answersByStep, measures);
  return measures;
}

/**
 * Builds cross-step measures for summary multipliers (SPEC C4.1-4).
 *
 * @param input - Branch, commits and optional draft step.
 * @returns Measure id to positive number.
 */
export function buildMeasuresFromCommits(input: {
  branch: BranchDocument;
  committed: CommittedAnswers;
  draftStepId?: string;
  draft?: StepAnswers;
}): Record<string, number> {
  const answersByStep =
    input.draftStepId !== undefined && input.draft !== undefined
      ? { ...input.committed, [input.draftStepId]: input.draft }
      : { ...input.committed };
  const visibleSteps = filterVisibleSteps(
    input.branch.steps,
    input.committed,
    input.draftStepId,
    input.draft,
  );
  return buildMeasures({
    branch: input.branch,
    visibleSteps,
    answersByStep,
  });
}
