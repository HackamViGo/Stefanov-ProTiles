/**
 * @file calculator step progress atom.
 */

import type { ReactElement } from "react";

/**
 * Step progress segments and numeric label.
 *
 * @param props - Current and total step counts.
 */
export function ProgressBar(props: {
  current: number;
  total: number;
  ariaLabel: string;
}): ReactElement {
  const segments = Array.from({ length: props.total }, (_, index) => {
    const position = index + 1;
    const className =
      position < props.current
        ? "calculator-progress__segment calculator-progress__segment--done"
        : position === props.current
          ? "calculator-progress__segment calculator-progress__segment--current"
          : "calculator-progress__segment";
    return <span key={position} className={className} />;
  });
  return (
    <div
      className="calculator-progress"
      role="progressbar"
      aria-label={props.ariaLabel}
      aria-valuenow={props.current}
      aria-valuemax={props.total}
    >
      <div className="calculator-progress__segments">{segments}</div>
      <span className="calculator-progress__label">
        {props.current} / {props.total}
      </span>
    </div>
  );
}
