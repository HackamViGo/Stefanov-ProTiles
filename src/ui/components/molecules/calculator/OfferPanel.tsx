/**
 * @file live offer summary panel.
 */

import type { ReactElement, ReactNode } from "react";
import type { EstimateViewModel } from "@/contracts/calculator/viewModels";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import { OfferTotal } from "./OfferTotal";
import { OfferLineGroup } from "./offerLineGroup";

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
