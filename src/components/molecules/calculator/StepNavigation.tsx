/**
 * @file back and next controls for a step.
 */

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";

/**
 * Step navigation with optional next hint.
 *
 * @param props - Navigation flags and handlers.
 */
export function StepNavigation(props: {
  canGoBack: boolean;
  canGoNext: boolean;
  showNext: boolean;
  backLabelBg: string;
  nextLabelBg: string;
  nextHint?: string;
  onBack: () => void;
  onNext: () => void;
}): ReactElement {
  const hintId = "calculator-next-hint";
  return (
    <div className="calculator-step__nav">
      {props.canGoBack ? (
        <Button variant="secondary" type="button" onClick={props.onBack}>
          {props.backLabelBg}
        </Button>
      ) : (
        <span className="calculator-step__nav-spacer" />
      )}
      {props.showNext ? (
        <Button
          variant="primary"
          type="button"
          disabled={!props.canGoNext}
          aria-describedby={
            props.nextHint !== undefined && !props.canGoNext ? hintId : undefined
          }
          onClick={props.onNext}
        >
          {props.nextLabelBg}
        </Button>
      ) : (
        <span className="calculator-step__nav-spacer" />
      )}
      {props.showNext && props.nextHint !== undefined && !props.canGoNext ? (
        <p className="calculator-step__nav-hint" id={hintId} role="status">
          {props.nextHint}
        </p>
      ) : null}
    </div>
  );
}
