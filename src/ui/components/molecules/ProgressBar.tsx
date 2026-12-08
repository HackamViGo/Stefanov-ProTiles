/**
 * @file step progress: ProgressStrip + StepIndex.
 */

import type { ReactElement } from "react";
import { ProgressStrip } from "../atoms/ProgressStrip";
import { StepIndex } from "../atoms/StepIndex";

/**
 * Segment strip with numeric step label.
 *
 * @param props - Current step index and total step count.
 */
export function ProgressBar(props: {
  current: number;
  total: number;
}): ReactElement {
  return (
    <div className="calculator-progress">
      <ProgressStrip current={props.current} total={props.total} />
      <StepIndex current={props.current} total={props.total} />
    </div>
  );
}
