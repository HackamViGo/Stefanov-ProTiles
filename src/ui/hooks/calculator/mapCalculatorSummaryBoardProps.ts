/**
 * @file maps useSummaryBoard output to presentational SummaryBoard props.
 */

import { fillCountTemplate } from "@/contracts/calculator/catalog";
import type { SummaryBoardHookInput } from "@/contracts/calculator/questionBoardViewModel";
import { mapSummaryBoardDisplayLine } from "@/contracts/handoff/handoffSummaryBoard";
import type { SummaryBoardProps } from "@/contracts/handoff/summaryBoardProps";
import type { UseSummaryBoardResult } from "./useSummaryBoard";

/**
 * Builds presentational props for SummaryBoard from calculator hook state.
 *
 * @param input - SummaryBoard hook input from useQuestionBoard.
 * @param board - Layout state from useSummaryBoard.
 * @returns Props for the presentational SummaryBoard organism.
 */
export function mapCalculatorSummaryBoardProps(
  input: SummaryBoardHookInput,
  board: UseSummaryBoardResult,
): SummaryBoardProps {
  const branch = input.branch;
  if (board.isFinal) {
    return {
      mode: "final",
      readyBadgeBg: branch.finalLayout.readyBadgeBg,
      titleBg: branch.finalBg.titleBg,
      offerTitleBg: branch.finalBg.offerTitleBg,
      includedGroupBg: branch.finalBg.includedGroupBg,
      afterVisitGroupBg: branch.finalBg.afterVisitGroupBg,
      disclaimerBg: branch.finalBg.disclaimerBg,
      inquiryCtaBg: branch.finalBg.inquiryCtaBg,
      restartBg: branch.finalBg.restartBg,
      includedLines: board.finalIncludedLines.map(mapSummaryBoardDisplayLine),
      afterVisitLines: board.finalAfterLines.map(mapSummaryBoardDisplayLine),
      includedOpen: board.includedOpen,
      afterOpen: board.afterOpen,
      accordionLabels: board.accordionLabels,
      finalMobileGroups: board.finalMobileGroups,
      total: input.summary.total,
      boardRef: board.boardRef,
      onIncludedToggle: board.onIncludedToggle,
      onAfterToggle: board.onAfterToggle,
      onHookClick: board.onHookClick,
      onRestart: board.onRestart,
    };
  }
  const moreLinesLabel =
    board.hiddenLiveCount > 0
      ? fillCountTemplate(branch.offerMoreLinesSuffixBg, board.hiddenLiveCount)
      : undefined;
  return {
    mode: "live",
    offerTitleBg: branch.finalBg.offerTitleBg,
    ...(board.visibleLiveLines.length === 0
      ? { emptyOfferBg: branch.finalBg.emptyOfferBg }
      : {}),
    offerBarJumpLabelBg: branch.offerBarJumpLabelBg,
    lines: board.visibleLiveLines.map(mapSummaryBoardDisplayLine),
    hiddenLiveCount: board.hiddenLiveCount,
    ...(moreLinesLabel !== undefined ? { moreLinesLabel } : {}),
    total: input.summary.total,
    summaryBarHidden: board.summaryBarHidden,
    boardRef: board.boardRef,
    onExpandLiveLines: board.onExpandLiveLines,
    onSummaryBarClick: board.onSummaryBarClick,
  };
}
