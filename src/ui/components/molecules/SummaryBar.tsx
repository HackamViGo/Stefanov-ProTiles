/**
 * @file mobile sticky bar: Button + total label text.
 */

import type { ReactElement } from "react";
import { Button } from "../atoms/Button";

/**
 * Sticky summary bar with CTA and formatted total.
 *
 * @param props - Button label, total text, and click handler.
 */
export function SummaryBar(props: {
  buttonLabel: string;
  totalText: string;
  totalLabel?: string;
  totalCopy?: boolean;
  onButtonClick: () => void;
  hidden?: boolean;
  /** Contacts hand-off: total left, toggle right, not sticky. */
  layout?: "calculator" | "contacts";
  "aria-expanded"?: boolean;
}): ReactElement {
  const totalClass =
    props.totalCopy === true
      ? "calculator-summary-bar__total calculator-summary-bar__total--copy"
      : "calculator-summary-bar__total";
  const layout = props.layout ?? "calculator";
  const barClass =
    layout === "contacts"
      ? "calculator-summary-bar calculator-summary-bar--contacts"
      : "calculator-summary-bar";
  const totalBlock =
    props.totalLabel !== undefined ? (
      <div className="calculator-summary-bar__total-block">
        <span className="calculator-summary-bar__total-label">
          {props.totalLabel}
        </span>
        <span className={totalClass}>{props.totalText}</span>
      </div>
    ) : (
      <span className={totalClass}>{props.totalText}</span>
    );
  const toggleButton = (
    <Button
      variant="primary"
      type="button"
      onClick={props.onButtonClick}
      {...(props["aria-expanded"] !== undefined
        ? { "aria-expanded": props["aria-expanded"] }
        : {})}
    >
      {props.buttonLabel}
      {layout === "contacts" ? (
        <span className="calculator-summary-bar__chevron" aria-hidden="true" />
      ) : null}
    </Button>
  );
  return (
    <div className={barClass} hidden={props.hidden === true}>
      {layout === "contacts" ? (
        <>
          {totalBlock}
          {toggleButton}
        </>
      ) : (
        <>
          {toggleButton}
          {totalBlock}
        </>
      )}
    </div>
  );
}
