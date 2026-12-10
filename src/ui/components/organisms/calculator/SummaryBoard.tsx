/**
 * @file live, final and embedded summary column (SPEC C9.1, C8-16, K4-3).
 */
/* eslint-disable react-hooks/refs -- WHY: boardRef callback false-positive with sibling props from calculator hooks */
"use client";

import { useState, type ReactElement } from "react";
import type { SummaryBoardDisplayLine } from "@/contracts/handoff/handoffSummaryBoard";
import type { SummaryBoardProps } from "@/contracts/handoff/summaryBoardProps";
import { Button } from "../../atoms/Button";
import { SummaryBar } from "../../molecules/SummaryBar";
import { SummaryRow } from "../../molecules/SummaryRow";

/** Totals with euro amounts keep the large serif size; copy-only totals use --text-base. */
function summaryTotalValueClass(value: string): string {
  const base = "calculator-summary__total-value";
  return value.includes("€")
    ? base
    : `${base} calculator-summary__total-value--copy`;
}

function lineRow(line: SummaryBoardDisplayLine): ReactElement {
  return (
    <SummaryRow
      key={`${line.label}-${line.note ?? ""}-${line.amount ?? ""}`}
      label={line.label}
      {...(line.note !== undefined ? { note: line.note } : {})}
      {...(line.amount !== undefined ? { amount: line.amount } : {})}
      {...(line.badgeVariant !== undefined
        ? {
            badgeVariant: line.badgeVariant,
            badgeLabel: line.badgeLabel ?? "",
          }
        : {})}
    />
  );
}

/**
 * Summary column with sticky bar on mobile step mode.
 *
 * @param props - Presentational live, final or embedded props.
 */
export function SummaryBoard(props: SummaryBoardProps): ReactElement {
  switch (props.mode) {
    case "live":
      return <LiveSummaryBoard {...props} />;
    case "final":
      return <FinalSummaryBoard {...props} />;
    case "embedded":
      return <EmbeddedSummaryBoard {...props} />;
  }
}

function LiveSummaryBoard(
  props: Extract<SummaryBoardProps, { mode: "live" }>,
): ReactElement {
  const { emptyOfferBg } = props;
  return (
    <>
      <aside
        ref={props.boardRef}
        className="calculator-summary"
        aria-labelledby="calculator-summary-heading"
      >
        <div className="calculator-summary__header">
          <h2
            className="calculator-summary__title"
            id="calculator-summary-heading"
          >
            {props.offerTitleBg}
          </h2>
        </div>
        <div className="calculator-summary__body">
          {emptyOfferBg !== undefined ? (
            <p className="calculator-summary__empty">{emptyOfferBg}</p>
          ) : (
            <ul className="calculator-summary__lines">
              {props.lines.map((line) => lineRow(line))}
            </ul>
          )}
          {props.moreLinesLabel !== undefined ? (
            <Button
              variant="text"
              type="button"
              className="calculator-summary__more"
              onClick={props.onExpandLiveLines}
            >
              {props.moreLinesLabel}
            </Button>
          ) : null}
        </div>
        <div className="calculator-summary__footer">
          <SummaryTotal total={props.total} />
        </div>
      </aside>
      <SummaryBar
        buttonLabel={props.offerBarJumpLabelBg}
        totalText={props.total.value}
        totalCopy={!props.total.value.includes("€")}
        onButtonClick={props.onSummaryBarClick}
        hidden={props.summaryBarHidden}
      />
    </>
  );
}

function EmbeddedSummaryBoard(
  props: Extract<SummaryBoardProps, { mode: "embedded" }>,
): ReactElement {
  const panel = (
    <aside
      className="calculator-summary calculator-summary--embedded"
      aria-labelledby="contacts-handoff-summary-heading"
    >
      <div className="calculator-summary__header">
        <h2
          className="calculator-summary__title"
          id="contacts-handoff-summary-heading"
        >
          {props.offerTitleBg}
        </h2>
      </div>
      <div className="calculator-summary__body">
        <SummaryLineSection
          title={props.includedGroupBg}
          accordionTitle={props.includedGroupBg}
          lines={props.includedLines}
          open
          onToggle={() => undefined}
          mobileAccordion={false}
        />
        <SummaryLineSection
          title={props.afterVisitGroupBg}
          accordionTitle={props.afterVisitGroupBg}
          lines={props.afterVisitLines}
          open
          onToggle={() => undefined}
          mobileAccordion={false}
        />
      </div>
      <div className="calculator-summary__footer">
        <SummaryTotal total={props.total} />
        <p className="calculator-summary__disclaimer">{props.disclaimerBg}</p>
      </div>
    </aside>
  );

  if (props.mobileCollapse === undefined) {
    return panel;
  }

  return (
    <EmbeddedHandoffMobileBoard
      panel={panel}
      toggleLabel={props.mobileCollapse.toggleLabel}
      total={props.total}
    />
  );
}

function EmbeddedHandoffMobileBoard(props: {
  panel: ReactElement;
  toggleLabel: string;
  total: { label: string; value: string };
}): ReactElement {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="contact-handoff-board__accordion">
      <SummaryBar
        layout="contacts"
        totalLabel={props.total.label}
        totalText={props.total.value}
        totalCopy={!props.total.value.includes("€")}
        buttonLabel={props.toggleLabel}
        onButtonClick={() => {
          setExpanded((open) => !open);
        }}
        aria-expanded={expanded}
      />
      <div className="contact-handoff-board__panel" hidden={!expanded}>
        {props.panel}
      </div>
    </div>
  );
}

function SummaryTotal(props: {
  total: { label: string; value: string };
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

function FinalSummaryBoard(
  props: Extract<SummaryBoardProps, { mode: "final" }>,
): ReactElement {
  return (
    <div className="calculator-layout calculator-layout--final">
      <div className="calculator-final__shell">
        <p className="calculator-final__ready">{props.readyBadgeBg}</p>
        <h2 className="calculator-final__title" id="calculator-final-heading">
          {props.titleBg}
        </h2>
        <aside
          ref={props.boardRef}
          className="calculator-summary calculator-summary--final"
          aria-labelledby="calculator-summary-heading"
        >
          <div className="calculator-summary__header">
            <h2
              className="calculator-summary__title"
              id="calculator-summary-heading"
            >
              {props.offerTitleBg}
            </h2>
          </div>
          <div className="calculator-summary__body">
            <SummaryLineSection
              title={props.includedGroupBg}
              accordionTitle={props.accordionLabels.included}
              lines={props.includedLines}
              open={props.includedOpen}
              onToggle={props.onIncludedToggle}
              mobileAccordion={props.finalMobileGroups}
            />
            <SummaryLineSection
              title={props.afterVisitGroupBg}
              accordionTitle={props.accordionLabels.after}
              lines={props.afterVisitLines}
              open={props.afterOpen}
              onToggle={props.onAfterToggle}
              mobileAccordion={props.finalMobileGroups}
            />
          </div>
          <div className="calculator-summary__footer">
            <SummaryTotal total={props.total} />
            <p className="calculator-summary__disclaimer">
              {props.disclaimerBg}
            </p>
            <div className="calculator-final__footer">
              <Button
                variant="primary"
                type="button"
                isCta
                onClick={props.onHookClick}
              >
                {props.inquiryCtaBg}
              </Button>
              <Button
                variant="text"
                type="button"
                className="calculator-final__restart"
                onClick={props.onRestart}
              >
                {props.restartBg}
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
  lines: SummaryBoardDisplayLine[];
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
        <span>({section.lines.length})</span>
      </h3>
      {list}
    </section>
  );
}

/* eslint-enable react-hooks/refs -- re-enable after presentational layout helpers */
