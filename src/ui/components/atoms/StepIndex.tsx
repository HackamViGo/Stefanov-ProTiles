/**
 * @file numeric step label n/N for calculator v2.
 */

import type { ReactElement } from "react";

/**
 * Renders the current step index as "n / N".
 *
 * @param props - Current and total step counts.
 */
export function StepIndex(props: {
  current: number;
  total: number;
}): ReactElement {
  return (
    <span className="calculator-progress__label">
      {props.current} / {props.total}
    </span>
  );
}
