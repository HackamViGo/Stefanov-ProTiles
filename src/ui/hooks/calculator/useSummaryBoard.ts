/**
 * @file SummaryBoard UI state, bar visibility and Hook hand-off (SPEC C3-9, C9.1–9.2).
 */
"use client";

import type { SummaryBoardHookInput } from "@/contracts/calculator/questionBoardViewModel";
import {
  summaryBoardFinalGroupLabels,
  visibleSummaryLines,
  type SummaryLine,
} from "@/contracts/calculator/summary";
import { useState } from "react";
import { useSummaryBoardObserver } from "./summaryBoard/useSummaryBoardObserver";
import { useSummaryFinalMobileGroups } from "./summaryBoard/useSummaryFinalLayout";
import { useSummaryBoardHookClick } from "./summaryBoard/useSummaryBoardHookClick";

/** Layout and event props returned by {@link useSummaryBoard}. */
export type UseSummaryBoardResult = {
  /** Whether the visitor is on the final summary screen. */
  isFinal: boolean;
  /** Ref callback for the summary panel intersection target. */
  boardRef: (node: HTMLElement | null) => void;
  /** When true, the mobile SummaryBar stays hidden. */
  summaryBarHidden: boolean;
  /** Scrolls the viewport to the summary panel. */
  onSummaryBarClick: () => void;
  /** Expands truncated live lines after “+N more”. */
  onExpandLiveLines: () => void;
  /** Toggles the included-lines accordion on mobile final. */
  onIncludedToggle: () => void;
  /** Toggles the after-visit accordion on mobile final. */
  onAfterToggle: () => void;
  /** Writes hand-off payload and opens contacts. */
  onHookClick: () => void;
  /** Restarts the branch from SummaryBoard footer. */
  onRestart: () => void;
  /** Filled accordion titles with counts. */
  accordionLabels: { included: string; after: string };
  /** Live lines visible before expand. */
  visibleLiveLines: SummaryLine[];
  /** Lines hidden behind the more suffix. */
  hiddenLiveCount: number;
  /** Mobile accordion open state for included lines. */
  includedOpen: boolean;
  /** Mobile accordion open state for after-visit lines. */
  afterOpen: boolean;
  /** When true, final groups render as accordions instead of static sections. */
  finalMobileGroups: boolean;
  /** Counting plus included lines for the first final group. */
  finalIncludedLines: SummaryLine[];
  /** After-visit lines for the second final group. */
  finalAfterLines: SummaryLine[];
};

/**
 * Manages SummaryBar intersection, accordions and The Hook write.
 *
 * @param props - Summary view model and navigation from useQuestionBoard.
 * @returns Layout props for SummaryBoard rendering.
 */
export function useSummaryBoard(
  props: SummaryBoardHookInput,
): UseSummaryBoardResult {
  const isFinal = props.screen === "final";
  const [liveLinesExpanded, setLiveLinesExpanded] = useState(false);
  const [includedOpen, setIncludedOpen] = useState(false);
  const [afterOpen, setAfterOpen] = useState(false);
  const observer = useSummaryBoardObserver(isFinal);
  const finalMobileGroups = useSummaryFinalMobileGroups();

  const finalIncludedLines = [
    ...props.summary.partitioned.counting,
    ...props.summary.partitioned.included,
  ];
  const finalAfterLines = props.summary.partitioned.afterVisit;
  const accordionLabels = summaryBoardFinalGroupLabels(
    props.branch,
    finalIncludedLines.length,
    finalAfterLines.length,
  );

  const sliced = visibleSummaryLines(
    props.summary.lines,
    liveLinesExpanded,
    isFinal,
  );

  const onHookClick = useSummaryBoardHookClick(props);

  return {
    isFinal,
    boardRef: observer.boardRef,
    summaryBarHidden: observer.summaryBarHidden,
    onSummaryBarClick: observer.scrollToBoard,
    onExpandLiveLines: () => {
      setLiveLinesExpanded(true);
    },
    includedOpen,
    afterOpen,
    onIncludedToggle: () => {
      setIncludedOpen((open) => !open);
    },
    onAfterToggle: () => {
      setAfterOpen((open) => !open);
    },
    onHookClick,
    onRestart: props.onRestart,
    accordionLabels,
    visibleLiveLines: sliced.lines,
    hiddenLiveCount: sliced.hiddenCount,
    finalMobileGroups,
    finalIncludedLines,
    finalAfterLines,
  };
}
