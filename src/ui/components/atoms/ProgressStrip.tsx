/**
 * @file step progress segments for calculator v2.
 */

import type { ReactElement } from "react";

function segmentClass(position: number, current: number): string {
  if (position < current) {
    return "calculator-progress__segment calculator-progress__segment--done";
  }
  if (position === current) {
    return "calculator-progress__segment calculator-progress__segment--current";
  }
  return "calculator-progress__segment";
}

/**
 * Segment strip for done, current, and upcoming steps.
 *
 * @param props - Current step index and total count.
 */
export function ProgressStrip(props: {
  current: number;
  total: number;
}): ReactElement {
  const nodes: ReactElement[] = [];
  for (let position = 1; position <= props.total; position += 1) {
    nodes.push(
      <span key={position} className={segmentClass(position, props.current)} />,
    );
  }
  return <div className="calculator-progress__segments">{nodes}</div>;
}
