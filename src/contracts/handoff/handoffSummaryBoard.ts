/**
 * @file SummaryBoard row mapping and hand-off group derivation (K4-3, K4-5).
 */

import type { PricingBadgeVariant } from "@/contracts/pricing/resolveBadge";
import type { HandoffLine, HandoffPayload } from "./handoffPayload";

/** One SummaryBoard row built from calculator or stored hand-off fields. */
export type SummaryBoardDisplayLine = {
  /** Primary line title. */
  label: string;
  /** Optional quantity or unit breakdown. */
  note?: string | undefined;
  /** Formatted amount when the row shows a number. */
  amount?: string | undefined;
  /** Badge style when the row has no price. */
  badgeVariant?: PricingBadgeVariant;
  /** Badge label copy beside the style. */
  badgeLabel?: string;
};

type SummaryBoardLineSource = {
  label: string;
  note?: string | undefined;
  amount?: string | undefined;
  badge?: { variant: PricingBadgeVariant; label: string } | undefined;
};

/**
 * Maps shared line fields into a presentational SummaryBoard row.
 *
 * @param line - Row fields from calculator materialization or stored payload.
 * @returns One SummaryBoard row for live, final or embedded rendering.
 */
export function mapSummaryBoardDisplayLine(
  line: SummaryBoardLineSource,
): SummaryBoardDisplayLine {
  const row: SummaryBoardDisplayLine = { label: line.label };
  if (line.note !== undefined) {
    row.note = line.note;
  }
  if (line.amount !== undefined) {
    row.amount = line.amount;
  }
  if (line.badge !== undefined) {
    row.badgeVariant = line.badge.variant;
    row.badgeLabel = line.badge.label;
  }
  return row;
}

function handoffLineSource(line: HandoffLine): SummaryBoardLineSource {
  const source: SummaryBoardLineSource = { label: line.label };
  if (line.note !== undefined) {
    source.note = line.note;
  }
  if (line.amount !== undefined) {
    source.amount = line.amount;
  }
  if (line.badge !== undefined) {
    source.badge = line.badge;
  }
  return source;
}

function summaryBoardLineFromHandoff(
  line: HandoffLine,
): SummaryBoardDisplayLine {
  return mapSummaryBoardDisplayLine(handoffLineSource(line));
}

/** Mobile collapse chrome for embedded SummaryBoard on `<contacts>` (K4-4). */
export type SummaryBoardEmbeddedCollapse = {
  /** Filled toggle label (e.g. „Вижте детайлите (3)“). */
  toggleLabel: string;
};

/** Read-only contacts hand-off SummaryBoard input (K4-3). */
export type SummaryBoardEmbeddedProps = {
  /** Discriminator for contacts embedded rendering. */
  mode: "embedded";
  /** Offer panel heading from stored final copy. */
  offerTitleBg: string;
  /** Included-lines group title from stored final copy. */
  includedGroupBg: string;
  /** After-visit group title from stored final copy. */
  afterVisitGroupBg: string;
  /** Disclaimer under the embedded total row. */
  disclaimerBg: string;
  /** Counting and included rows derived from stored lines. */
  includedLines: SummaryBoardDisplayLine[];
  /** After-visit rows derived from stored lines. */
  afterVisitLines: SummaryBoardDisplayLine[];
  /** Total row with contacts hand-off label copy. */
  total: { label: string; value: string };
  /** Mobile collapse toggle; omitted on desktop. */
  mobileCollapse?: SummaryBoardEmbeddedCollapse;
};

/**
 * Maps a fresh hand-off payload to embedded SummaryBoard props.
 *
 * @param input - Payload and contacts copy for totals and mobile chrome.
 * @returns Presentational embedded SummaryBoard props.
 */
export function buildHandoffSummaryBoardProps(input: {
  payload: HandoffPayload;
  totalLabelBg: string;
  mobileCollapse?: SummaryBoardEmbeddedCollapse;
}): SummaryBoardEmbeddedProps {
  const { payload, totalLabelBg, mobileCollapse } = input;
  const finalBg = payload.finalBg;
  const groups = payload.boardGroups;
  return {
    mode: "embedded",
    offerTitleBg: finalBg.offerTitleBg,
    includedGroupBg: finalBg.includedGroupBg,
    afterVisitGroupBg: finalBg.afterVisitGroupBg,
    disclaimerBg: finalBg.disclaimerBg,
    includedLines: groups.included.map(summaryBoardLineFromHandoff),
    afterVisitLines: groups.afterVisit.map(summaryBoardLineFromHandoff),
    total: { label: totalLabelBg, value: payload.total.value },
    ...(mobileCollapse !== undefined ? { mobileCollapse } : {}),
  };
}
