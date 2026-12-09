/**
 * @file live and final summary column (SPEC C9.1, C8-16).
 */
/* eslint-disable react-hooks/refs -- WHY: boardRef callback false-positive with sibling handlers from useSummaryBoard */
"use client";

import type { ReactElement } from "react";
import { fillCountTemplate } from "@/contracts/calculator/catalog";
import type { SummaryLine } from "@/contracts/calculator/summary";
import {
  useSummaryBoard,
  type UseSummaryBoardResult,
} from "@/ui/hooks/calculator/useSummaryBoard";
import type { SummaryBoardHookInput } from "@/contracts/calculator/questionBoardViewModel";
import { Button } from "../../atoms/Button";
import { SummaryBar } from "../../molecules/SummaryBar";
import { SummaryRow } from "../../molecules/SummaryRow";

/**
 * Summary column with sticky bar on mobile step mode.
 *
 * @param props - Summary slice from useQuestionBoard.
 */
export function SummaryBoard(props: SummaryBoardHookInput): ReactElement {
  const board = useSummaryBoard(props);
  if (board.isFinal) {
    return <FinalSummaryBoard props={props} board={board} />;
  }
  return <LiveSummaryBoard props={props} board={board} />;
}

/** Totals with euro amounts keep the large serif size; copy-only totals use --text-base. */
function summaryTotalValueClass(value: string): string {
  const base = "calculator-summary__total-value";
  return value.includes("€")
    ? base
    : `${base} calculator-summary__total-value--copy`;
}

function lineRow(line: SummaryLine): ReactElement {
  return (
    <SummaryRow
      key={`${line.label}-${line.note ?? ""}-${line.amount ?? ""}`}
      label={line.label}
      {...(line.note !== undefined ? { note: line.note } : {})}
      {...(line.amount !== undefined ? { amount: line.amount } : {})}
      {...(line.badge !== undefined
        ? {
            badgeVariant: line.badge.variant,
            badgeLabel: line.badge.label,
          }
        : {})}
    />
  );
}

function LiveSummaryBoard(input: {
  props: SummaryBoardHookInput;
  board: UseSummaryBoardResult;
}): ReactElement {
  const { props, board } = input;
  const empty =
    board.visibleLiveLines.length === 0
      ? props.branch.finalBg.emptyOfferBg
      : undefined;
  return (
    <>
      <aside
        ref={board.boardRef}
        className="calculator-summary"
        aria-labelledby="calculator-summary-heading"
      >
        <div className="calculator-summary__header">
          <h2
            className="calculator-summary__title"
            id="calculator-summary-heading"
          >
            {props.branch.finalBg.offerTitleBg}
          </h2>
        </div>
        <div className="calculator-summary__body">
          {empty !== undefined ? (
            <p className="calculator-summary__empty">{empty}</p>
          ) : (
            <ul className="calculator-summary__lines">
              {board.visibleLiveLines.map((line) => lineRow(line))}
            </ul>
          )}
          {board.hiddenLiveCount > 0 ? (
            <Button
              variant="text"
              type="button"
              className="calculator-summary__more"
              onClick={board.onExpandLiveLines}
            >
              {fillCountTemplate(
                props.branch.offerMoreLinesSuffixBg,
                board.hiddenLiveCount,
              )}
            </Button>
          ) : null}
        </div>
        <div className="calculator-summary__footer">
          <SummaryTotal total={props.summary.total} />
        </div>
      </aside>
      <SummaryBar
        buttonLabel={props.branch.offerBarJumpLabelBg}
        totalText={props.summary.total.value}
        totalCopy={!props.summary.total.value.includes("€")}
        onButtonClick={board.onSummaryBarClick}
        hidden={board.summaryBarHidden}
      />
    </>
  );
}

function SummaryTotal(props: {
  total: SummaryBoardHookInput["summary"]["total"];
}): ReactElement {
  return (
    <div className="calculator-summary__total">
      <span className="calculator-summary__total-label">
        {props.total.label}
      </span>
      <span
        className={summaryTotalValueClass(props.total.value)}
        aria-live="polite"
      >
        {props.total.value}
      </span>
    </div>
  );
}

function FinalSummaryBoard(input: {
  props: SummaryBoardHookInput;
  board: UseSummaryBoardResult;
}): ReactElement {
  const { props, board } = input;
  const branch = props.branch;
  return (
    <div className="calculator-layout calculator-layout--final">
      <div className="calculator-final__shell">
        <p className="calculator-final__ready">
          {branch.finalLayout.readyBadgeBg}
        </p>
        <h2 className="calculator-final__title" id="calculator-final-heading">
          {branch.finalBg.titleBg}
        </h2>
        <aside
          ref={board.boardRef}
          className="calculator-summary calculator-summary--final"
          aria-labelledby="calculator-summary-heading"
        >
          <div className="calculator-summary__header">
            <h2
              className="calculator-summary__title"
              id="calculator-summary-heading"
            >
              {branch.finalBg.offerTitleBg}
            </h2>
          </div>
          <div className="calculator-summary__body">
            <SummaryLineSection
              title={branch.finalBg.includedGroupBg}
              accordionTitle={board.accordionLabels.included}
              lines={board.finalIncludedLines}
              open={board.includedOpen}
              onToggle={board.onIncludedToggle}
              mobileAccordion={board.finalMobileGroups}
            />
            <SummaryLineSection
              title={branch.finalBg.afterVisitGroupBg}
              accordionTitle={board.accordionLabels.after}
              lines={board.finalAfterLines}
              open={board.afterOpen}
              onToggle={board.onAfterToggle}
              mobileAccordion={board.finalMobileGroups}
            />
          </div>
          <div className="calculator-summary__footer">
            <SummaryTotal total={props.summary.total} />
            <p className="calculator-summary__disclaimer">
              {branch.finalBg.disclaimerBg}
            </p>
            <div className="calculator-final__footer">
              <Button
                variant="primary"
                type="button"
                isCta
                onClick={board.onHookClick}
              >
                {branch.finalBg.inquiryCtaBg}
              </Button>
              <Button
                variant="text"
                type="button"
                className="calculator-final__restart"
                onClick={board.onRestart}
              >
                {branch.finalBg.restartBg}
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SummaryLineSection(section: {
  title: string;
  accordionTitle: string;
  lines: SummaryLine[];
  open: boolean;
  onToggle: () => void;
  mobileAccordion: boolean;
}): ReactElement | null {
  if (section.lines.length === 0) {
    return null;
  }
  const list = (
    <ul className="calculator-summary__lines">
      {section.lines.map((line) => lineRow(line))}
    </ul>
  );
  if (section.mobileAccordion) {
    return (
      <details className="calculator-summary__group" open={section.open}>
        <summary
          className="calculator-summary__group-title"
          onClick={(event) => {
            event.preventDefault();
            section.onToggle();
          }}
        >
          <span>{section.accordionTitle}</span>
        </summary>
        {list}
      </details>
    );
  }
  return (
    <section className="calculator-summary__group">
      <h3 className="calculator-summary__group-title">
        <span>{section.title}</span>
        <span>{fillCountTemplate("({count})", section.lines.length)}</span>
      </h3>
      {list}
    </section>
  );
}

/* eslint-enable react-hooks/refs -- re-enable after SummaryBoard layout helpers */
