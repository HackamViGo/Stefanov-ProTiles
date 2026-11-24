/**
 * @file one calculator question step.
 */

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { ProgressBar } from "../../atoms/ProgressBar";
import type { CalculatorStepCardProps } from "./calculatorStepCardTypes";
import { resolveCalculatorStepProgress } from "./calculatorStepCardProgress";

function StepNavHint(props: {
  nextHint: string;
  showNextHintError?: boolean;
  canGoNext: boolean;
}): ReactElement | null {
  const hintId = "calculator-next-hint";
  const showError = props.showNextHintError === true && !props.canGoNext;
  return (
    <p
      className={
        showError
          ? "calculator-step__nav-hint calculator-step__nav-hint--error"
          : "calculator-step__nav-hint"
      }
      id={hintId}
      role="status"
    >
      {props.nextHint}
    </p>
  );
}

function StepNavigation(props: {
  canGoBack: boolean;
  canGoNext: boolean;
  showNext: boolean;
  backLabelBg: string;
  nextLabelBg: string;
  nextHint?: string;
  showNextHintError?: boolean;
  onBack: () => void;
  onNext: () => void;
}): ReactElement {
  const hintId = "calculator-next-hint";
  const showHint =
    props.nextHint !== undefined &&
    (!props.canGoNext || props.showNextHintError === true);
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
          aria-describedby={showHint ? hintId : undefined}
          onClick={props.onNext}
        >
          {props.nextLabelBg}
        </Button>
      ) : (
        <span className="calculator-step__nav-spacer" />
      )}
      {props.showNext && props.nextHint !== undefined && showHint ? (
        <StepNavHint
          nextHint={props.nextHint}
          canGoNext={props.canGoNext}
          {...(props.showNextHintError === true
            ? { showNextHintError: true }
            : {})}
        />
      ) : null}
    </div>
  );
}

/**
 * Renders the active step card.
 *
 * @param props - Step view model, answers, and navigation handlers.
 */
export function CalculatorStepCard(
  props: CalculatorStepCardProps,
): ReactElement {
  const { current: stepNumber, total: stepTotal } =
    resolveCalculatorStepProgress(props);
  const escapeSelected = props.answers.escapes.includes(
    props.step.escape?.id ?? "",
  );
  const escapeClassName = escapeSelected
    ? "calculator-escape calculator-escape--selected"
    : "calculator-escape";
  return (
    <section
      className="calculator-step"
      aria-labelledby="calculator-step-title"
    >
      <p className="calculator-step__eyebrow">{props.flow.finalBg.eyebrowBg}</p>
      <ProgressBar
        current={stepNumber}
        total={stepTotal}
        ariaLabel={`${String(stepNumber)} / ${String(stepTotal)}`}
      />
      <h2
        id="calculator-step-title"
        className="calculator-step__question"
        tabIndex={-1}
      >
        {props.step.questionBg}
      </h2>
      {props.step.hintBg !== undefined ? (
        <p className="calculator-step__hint">{props.step.hintBg}</p>
      ) : null}
      {props.children}
      {props.step.escape !== undefined ? (
        <div className={escapeClassName}>
          <span className="calculator-option__check" aria-hidden />
          <Button
            variant="text"
            type="button"
            onClick={() => {
              props.onEscape(props.step.escape?.id ?? "");
            }}
          >
            {props.step.escape.labelBg}
          </Button>
        </div>
      ) : null}
      <StepNavigation
        canGoBack={props.canGoBack}
        canGoNext={props.canGoNext}
        showNext={props.step.advance === "manual"}
        backLabelBg={props.backLabelBg}
        nextLabelBg={props.nextLabelBg}
        {...(props.step.nextHintBg !== undefined
          ? { nextHint: props.step.nextHintBg }
          : {})}
        {...(props.attemptedAdvance && !props.canGoNext
          ? { showNextHintError: true }
          : {})}
        onBack={props.onBack}
        onNext={props.onNext}
      />
    </section>
  );
}
