/**
 * @file presentational props for SummaryBoard (C9.1, K4-3).
 */

import type {
  SummaryBoardDisplayLine,
  SummaryBoardEmbeddedProps,
} from "./handoffSummaryBoard";

type SummaryTotalDisplay = {
  label: string;
  value: string;
};

type SummaryBoardLiveProps = {
  mode: "live";
  offerTitleBg: string;
  emptyOfferBg?: string;
  offerBarJumpLabelBg: string;
  lines: SummaryBoardDisplayLine[];
  hiddenLiveCount: number;
  moreLinesLabel?: string;
  total: SummaryTotalDisplay;
  summaryBarHidden: boolean;
  boardRef: (node: HTMLElement | null) => void;
  onExpandLiveLines: () => void;
  onSummaryBarClick: () => void;
};

type SummaryBoardFinalProps = {
  mode: "final";
  readyBadgeBg: string;
  titleBg: string;
  offerTitleBg: string;
  includedGroupBg: string;
  afterVisitGroupBg: string;
  disclaimerBg: string;
  inquiryCtaBg: string;
  restartBg: string;
  includedLines: SummaryBoardDisplayLine[];
  afterVisitLines: SummaryBoardDisplayLine[];
  includedOpen: boolean;
  afterOpen: boolean;
  accordionLabels: { included: string; after: string };
  finalMobileGroups: boolean;
  total: SummaryTotalDisplay;
  boardRef: (node: HTMLElement | null) => void;
  onIncludedToggle: () => void;
  onAfterToggle: () => void;
  onHookClick: () => void;
  onRestart: () => void;
};

/** Presentational SummaryBoard props for live, final, or contacts embedded mode. */
export type SummaryBoardProps =
  SummaryBoardLiveProps | SummaryBoardFinalProps | SummaryBoardEmbeddedProps;
