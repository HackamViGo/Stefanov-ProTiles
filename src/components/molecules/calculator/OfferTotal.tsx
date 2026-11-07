/**
 * @file offer footer total and disclaimer.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Total row and disclaimer in the offer panel.
 *
 * @param props - Total label and footer copy.
 */
export function OfferTotal(props: {
  totalLabel?: string;
  totalRowLabelBg: string;
  disclaimer: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <div className="calculator-offer__footer">
      {props.totalLabel !== undefined ? (
        <div className="calculator-offer__total">
          <span className="calculator-offer__total-label">{props.totalRowLabelBg}</span>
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
