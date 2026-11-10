/**
 * @file live offer summary panel, line groups, and total.
 */

import { useState, type ReactElement, type ReactNode } from "react";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type {
  EstimateLineViewModel,
  EstimateViewModel,
} from "@/contracts/calculator/viewModels";
import { Badge } from "../../atoms/Badge";
import { Button } from "../../atoms/Button";

const OFFER_COLLAPSE_THRESHOLD = 6;

function visibleOfferLines(
  lines: EstimateLineViewModel[],
  expanded: boolean,
  finalMode: boolean,
): { lines: EstimateLineViewModel[]; hiddenCount: number } {
  if (finalMode || expanded || lines.length <= OFFER_COLLAPSE_THRESHOLD) {
    return { lines, hiddenCount: 0 };
  }
  const shown = OFFER_COLLAPSE_THRESHOLD - 1;
  return {
    lines: lines.slice(0, shown),
    hiddenCount: lines.length - shown,
  };
}

function OfferLine(props: {
  line: EstimateLineViewModel;
  badgeLabels: Record<"inspection" | "quotation" | "included" | "gift", string>;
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

function OfferLineGroup(props: {
  groupKey: string;
  titleBg: string;
  lines: EstimateLineViewModel[];
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  finalMode: boolean;
  showHeading: boolean;
}): ReactElement | null {
  const [expanded, setExpanded] = useState(false);
  if (props.lines.length === 0) {
    return null;
  }
  const sliced = visibleOfferLines(props.lines, expanded, props.finalMode);
  return (
    <>
      {props.showHeading ? (
        <h3 className="calculator-offer__group-title">
          <span>{props.titleBg}</span>
          {props.groupKey === "after" ? (
            <span>({props.lines.length})</span>
          ) : null}
        </h3>
      ) : null}
      <ul className="calculator-offer__lines">
        {sliced.lines.map((line) => (
          <OfferLine
            key={line.id}
            line={line}
            badgeLabels={props.badgeLabels}
          />
        ))}
      </ul>
      {sliced.hiddenCount > 0 ? (
        <Button
          variant="text"
          type="button"
          className="calculator-offer__more"
          onClick={() => {
            setExpanded(true);
          }}
        >
          +{sliced.hiddenCount} {props.moreLinesSuffixBg}
        </Button>
      ) : null}
    </>
  );
}

function OfferTotal(props: {
  totalLabel?: string;
  totalRowLabelBg: string;
  disclaimer: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <div className="calculator-offer__footer">
      {props.totalLabel !== undefined ? (
        <div className="calculator-offer__total">
          <span className="calculator-offer__total-label">
            {props.totalRowLabelBg}
          </span>
          <span className="calculator-offer__total-value" aria-live="polite">
            {props.totalLabel}
          </span>
        </div>
      ) : null}
      <p className="calculator-offer__disclaimer">{props.disclaimer}</p>
      {props.children}
    </div>
  );
}

/**
 * Sticky offer panel on question screens.
 *
 * @param props - Live estimate view model and badge labels.
 */
export function OfferPanel(props: {
  estimate: EstimateViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  finalMode?: boolean;
  footerActions?: ReactNode;
}): ReactElement {
  const included = props.estimate.lines.filter(
    (line) => line.group === "included",
  );
  const after = props.estimate.lines.filter((line) => line.group === "after");
  const hasTotal = props.estimate.totalLabelBg !== undefined;
  const finalMode = props.finalMode === true;
  return (
    <aside
      className={`calculator-offer${finalMode ? "calculator-offer--final" : ""}`}
      id="calculator-offer-summary"
      {...(finalMode
        ? { "aria-label": props.estimate.offerTitleBg }
        : { "aria-labelledby": "calculator-offer-heading" })}
    >
      {finalMode ? null : (
        <div className="calculator-offer__header">
          <h2 id="calculator-offer-heading" className="calculator-offer__title">
            {props.estimate.offerTitleBg}
          </h2>
        </div>
      )}
      <div
        className="calculator-offer__body"
        {...(finalMode ? {} : { tabIndex: 0 })}
      >
        {hasTotal || included.length > 0 ? (
          <OfferLineGroup
            groupKey="included"
            titleBg={props.estimate.includedGroupBg}
            lines={included}
            badgeLabels={props.badgeLabels}
            moreLinesSuffixBg={props.moreLinesSuffixBg}
            finalMode={finalMode}
            showHeading
          />
        ) : (
          <p className="calculator-offer__empty">
            {props.estimate.emptyOfferBg}
          </p>
        )}
        <OfferLineGroup
          groupKey="after"
          titleBg={props.estimate.afterVisitGroupBg}
          lines={after}
          badgeLabels={props.badgeLabels}
          moreLinesSuffixBg={props.moreLinesSuffixBg}
          finalMode={finalMode}
          showHeading={after.length > 0}
        />
      </div>
      <OfferTotal
        totalRowLabelBg={props.estimate.totalRowLabelBg}
        disclaimer={props.estimate.disclaimerBg}
        {...(props.estimate.totalLabelBg !== undefined
          ? { totalLabel: props.estimate.totalLabelBg }
          : {})}
      >
        {props.footerActions}
      </OfferTotal>
    </aside>
  );
}
