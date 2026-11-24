/**
 * @file calculator Offer summary shell molecule.
 */

import type { ReactElement, ReactNode } from "react";
import type { EstimateViewModel } from "@/contracts/calculator/viewModels";
import { offerPanelAsideClassName } from "./offerLineVisibility";

/** Props for the calculator Offer summary shell. */
export type OfferSummaryShellProps = {
  /** Live or final estimate view model. */
  estimate: EstimateViewModel;
  /** Final screen layout (no question-screen header). */
  finalMode?: boolean;
  /** Contacts hand-off sidebar without the final two-column grid. */
  embedded?: boolean;
  /** Slot inside the total footer. */
  footerActions?: ReactNode;
  /** Offer groups rendered in the body. */
  children: ReactNode;
  /** When false, hides total row and disclaimer. */
  showFooter?: boolean;
};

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
 * Renders the Offer summary shell, header, body slot, and optional footer.
 *
 * @param props - Estimate, layout flags, body, and footer actions.
 * @returns Aside element for question or final screens.
 */
export function OfferSummaryShell(props: OfferSummaryShellProps): ReactElement {
  const embedded = props.embedded === true;
  const finalMode = props.finalMode === true || embedded;
  const showFooter = props.showFooter !== false;
  return (
    <aside
      className={offerPanelAsideClassName({
        finalMode: props.finalMode === true,
        embedded,
      })}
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
        {props.children}
      </div>
      {showFooter ? (
        <OfferTotal
          totalRowLabelBg={props.estimate.totalRowLabelBg}
          disclaimer={props.estimate.disclaimerBg}
          {...(props.estimate.totalLabelBg !== undefined
            ? { totalLabel: props.estimate.totalLabelBg }
            : {})}
          children={props.footerActions}
        />
      ) : null}
    </aside>
  );
}
