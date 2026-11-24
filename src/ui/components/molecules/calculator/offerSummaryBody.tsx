/**
 * @file calculator Offer summary groups molecule.
 */

import { useState, type ReactElement } from "react";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type {
  EstimateLineViewModel,
  EstimateViewModel,
} from "@/contracts/calculator/viewModels";
import { Badge } from "../../atoms/Badge";
import { Button } from "../../atoms/Button";
import { offerLinesClassName, visibleOfferLines } from "./offerLineVisibility";
import { partitionOfferLines } from "./offerPanelPartitions";

type GroupLayout = "static" | "accordion";

/** Props for the calculator Offer summary groups. */
export type OfferSummaryBodyProps = {
  /** Live or final estimate view model. */
  estimate: EstimateViewModel;
  /** Badge labels for priced lines. */
  badgeLabels: CalculatorDisplayLabels["badges"];
  /** Suffix for collapsed “+N more” control. */
  moreLinesSuffixBg: string;
  /** Final screen skips line collapse. */
  finalMode: boolean;
  /** Static headings vs accordions. */
  groupLayout: GroupLayout;
  /** Initial open state for accordion groups. */
  accordionOpen?: boolean;
  /** Count-filled accordion summaries. */
  toggleLabels?: { includedBg: string; afterBg: string };
};

type OfferLineGroupProps = Pick<
  OfferSummaryBodyProps,
  "badgeLabels" | "moreLinesSuffixBg" | "groupLayout" | "accordionOpen"
> & {
  groupKey: "included" | "after";
  titleBg: string;
  summaryBg?: string;
  lines: EstimateLineViewModel[];
  finalMode: boolean;
  showHeading: boolean;
};

function OfferLine(props: {
  line: EstimateLineViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
}): ReactElement {
  const badge = props.line.badge;
  return (
    <li className="calculator-offer__line">
      <span className="calculator-offer__line-label">{props.line.labelBg}</span>
      {props.line.noteBg !== undefined ? (
        <span className="calculator-offer__line-note">{props.line.noteBg}</span>
      ) : null}
      <span className="calculator-offer__line-price">
        {badge !== undefined ? (
          <Badge variant={badge}>{props.badgeLabels[badge]}</Badge>
        ) : (
          props.line.priceLabelBg
        )}
      </span>
    </li>
  );
}

function OfferLineGroup(props: OfferLineGroupProps): ReactElement | null {
  const [expanded, setExpanded] = useState(false);
  if (props.lines.length === 0) {
    return null;
  }
  const sliced = visibleOfferLines(props.lines, expanded, props.finalMode);
  const linesList = (
    <ul className={offerLinesClassName(props.finalMode, props.groupKey)}>
      {sliced.lines.map((line) => (
        <OfferLine key={line.id} line={line} badgeLabels={props.badgeLabels} />
      ))}
    </ul>
  );
  const moreButton =
    sliced.hiddenCount > 0 ? (
      <Button
        variant="text"
        type="button"
        className="calculator-offer__more"
        onClick={() => {
          setExpanded(true);
        }}
      >
        +{String(sliced.hiddenCount)} {props.moreLinesSuffixBg}
      </Button>
    ) : null;
  if (props.groupLayout === "accordion") {
    return (
      <details
        className="calculator-offer__group"
        open={props.accordionOpen === true}
      >
        <summary className="calculator-offer__group-title">
          <span>{props.summaryBg ?? props.titleBg}</span>
        </summary>
        {linesList}
        {moreButton}
      </details>
    );
  }
  return (
    <>
      {props.showHeading ? (
        <h3 className="calculator-offer__group-title">
          <span>{props.titleBg}</span>
          {props.groupKey === "after" ? (
            <span>({String(props.lines.length)})</span>
          ) : null}
        </h3>
      ) : null}
      {linesList}
      {moreButton}
    </>
  );
}

/**
 * Renders the included and after-visit groups of the Offer summary.
 *
 * @param props - Estimate, labels, and layout mode.
 * @returns Offer groups or the empty-state message.
 */
export function OfferSummaryBody(props: OfferSummaryBodyProps): ReactElement {
  const { included, after, hasTotal } = partitionOfferLines(props.estimate);
  const groupBase = {
    badgeLabels: props.badgeLabels,
    moreLinesSuffixBg: props.moreLinesSuffixBg,
    finalMode: props.finalMode,
    groupLayout: props.groupLayout,
    ...(props.accordionOpen !== undefined
      ? { accordionOpen: props.accordionOpen }
      : {}),
  };
  return (
    <>
      {hasTotal || included.length > 0 ? (
        <OfferLineGroup
          groupKey="included"
          titleBg={props.estimate.includedGroupBg}
          {...(props.toggleLabels?.includedBg !== undefined
            ? { summaryBg: props.toggleLabels.includedBg }
            : {})}
          lines={included}
          showHeading
          {...groupBase}
        />
      ) : (
        <p className="calculator-offer__empty">{props.estimate.emptyOfferBg}</p>
      )}
      <OfferLineGroup
        groupKey="after"
        titleBg={props.estimate.afterVisitGroupBg}
        {...(props.toggleLabels?.afterBg !== undefined
          ? { summaryBg: props.toggleLabels.afterBg }
          : {})}
        lines={after}
        showHeading={after.length > 0}
        {...groupBase}
      />
    </>
  );
}
