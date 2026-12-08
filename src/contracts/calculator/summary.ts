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
  mergeCommittedDraftAnswers,
  promptTriggeredByQuantities,
} from "./answers";
import type {
  BranchDocument,
  BranchEscape,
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
export function resolveMultiplier(input: {
  item: CatalogItem;
  option: BranchOption;
  answers: StepAnswers;
}): number {
  if (input.item.unit === "fixed") {
    return 1;
  }
  if (input.option.quantityFrom !== undefined) {
    const measured = input.answers.measures[input.option.quantityFrom];
    return measured ?? 0;
  }
  if (input.option.kind === "quantity") {
    return input.answers.quantities[input.option.id] ?? 0;
  }
  return 1;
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
  index: CatalogIndex;
  labels: PricingDisplayLabels;
}): SummaryLine | undefined {
  const label = resolveLineLabel(input.option, input.index);

  const badge = resolveBadge(input.item, input.labels);
  if (badge !== null) {
    return {
      label,
      badge,
      countsTowardTotal: false,
    };
  }

  const priced = pricedCatalogItem(input.item);
  if (priced === undefined) {
    return undefined;
  }

  const multiplier = resolveMultiplier({
    item: input.item,
    option: input.option,
    answers: input.answers,
  });
  if (multiplier <= 0) {
    return undefined;
  }

  const roundedMinor = Math.round(priced.amountMinor * multiplier);
  if (roundedMinor <= 0) {
    return undefined;
  }

  const note = buildQuantityNote({
    item: priced,
    quantity: multiplier,
    labels: input.labels,
    lineTotalMinor: roundedMinor,
  });
  const amount = formatLineAmount(priced, roundedMinor, input.labels);

  const line: SummaryLine = {
    label,
    amount,
    roundedMinor,
    countsTowardTotal: true,
  };
  if (note !== undefined) {
    line.note = note;
  }
  return line;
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
    index: input.index,
    labels: input.labels,
  });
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
  index: CatalogIndex;
  labels: PricingDisplayLabels;
}): SummaryLine[] {
  if (input.answers.escapeId !== undefined) {
    const escape = input.step.escape;
    if (
      escape !== undefined &&
      escape.id === input.answers.escapeId &&
      escape.effect === "add_inspection_line"
    ) {
      return [inspectionEscapeLine(escape, input.labels)];
    }
    return [];
  }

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
  const promptLine = promptInspectionLine(input);
  if (promptLine !== undefined) {
    lines.push(promptLine);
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
}): SummaryViewModel {
  const answersByStep = mergeCommittedDraftAnswers(input);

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
        index: input.index,
        labels: input.labels,
      }),
    );
  }

  const partitioned = partitionLines(lines);
  const total = computeTotal(lines, {
    totalLabelBg: input.branch.finalBg.totalLabelBg,
    emptyTotalBg: input.branch.offerBarEmptyTotalBg,
    noCountingTotalBg:
      input.branch.noCountingTotalBg ?? input.branch.offerBarEmptyTotalBg,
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
