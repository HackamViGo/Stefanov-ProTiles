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
  totalCopy?: boolean;
  onButtonClick: () => void;
  hidden?: boolean;
}): ReactElement {
  const totalClass =
    props.totalCopy === true
      ? "calculator-summary-bar__total calculator-summary-bar__total--copy"
      : "calculator-summary-bar__total";
  return (
    <div className="calculator-summary-bar" hidden={props.hidden === true}>
      <Button variant="primary" type="button" onClick={props.onButtonClick}>
        {props.buttonLabel}
      </Button>
      <span className={totalClass}>{props.totalText}</span>
    </div>
  );
}
