/**
 * @file builds presentational SummaryBoard props for organism markup tests.
 */

import { mapCalculatorSummaryBoardProps } from "@/ui/hooks/calculator/mapCalculatorSummaryBoardProps";
import type { UseSummaryBoardResult } from "@/ui/hooks/calculator/useSummaryBoard";
import {
  summaryBoardFinalGroupLabels,
  visibleSummaryLines,
} from "@/contracts/calculator/summary";
import type { SummaryBoardProps } from "@/contracts/handoff/summaryBoardProps";
import { summaryBoardFixture } from "./summaryBoardFixture";

const noopRef = (): void => undefined;
const noop = (): void => undefined;

function staticFinalBoard(
  input: ReturnType<typeof summaryBoardFixture>,
): UseSummaryBoardResult {
  const includedLines = [
    ...input.summary.partitioned.counting,
    ...input.summary.partitioned.included,
  ];
  const afterVisitLines = input.summary.partitioned.afterVisit;
  const accordionLabels = summaryBoardFinalGroupLabels(
    input.branch,
    includedLines.length,
    afterVisitLines.length,
  );
  return {
    isFinal: true,
    boardRef: noopRef,
    summaryBarHidden: false,
    onSummaryBarClick: noop,
    onExpandLiveLines: noop,
    onIncludedToggle: noop,
    onAfterToggle: noop,
    onHookClick: noop,
    onRestart: noop,
    accordionLabels,
    visibleLiveLines: [],
    hiddenLiveCount: 0,
    includedOpen: false,
    afterOpen: false,
    finalMobileGroups: false,
    finalIncludedLines: includedLines,
    finalAfterLines: afterVisitLines,
  };
}

function liveBoardResult(
  input: ReturnType<typeof summaryBoardFixture>,
): UseSummaryBoardResult {
  const sliced = visibleSummaryLines(input.summary.lines, false, false);
  return {
    isFinal: false,
    boardRef: noopRef,
    summaryBarHidden: false,
    onSummaryBarClick: noop,
    onExpandLiveLines: noop,
    onIncludedToggle: noop,
    onAfterToggle: noop,
    onHookClick: noop,
    onRestart: noop,
    accordionLabels: { included: "", after: "" },
    visibleLiveLines: sliced.lines,
    hiddenLiveCount: sliced.hiddenCount,
    includedOpen: false,
    afterOpen: false,
    finalMobileGroups: false,
    finalIncludedLines: [],
    finalAfterLines: [],
  };
}

/**
 * Presentational SummaryBoard props derived from calculator hook input.
 *
 * @param overrides - Partial hook input overrides.
 * @returns Props for static SummaryBoard render tests.
 */
export function summaryBoardPresentationalFixture(
  overrides: Parameters<typeof summaryBoardFixture>[0] = {},
): SummaryBoardProps {
  const input = summaryBoardFixture(overrides);
  return input.screen === "final"
    ? mapCalculatorSummaryBoardProps(input, staticFinalBoard(input))
    : mapCalculatorSummaryBoardProps(input, liveBoardResult(input));
}
