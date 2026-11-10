/**
 * @file one calculator question step.
 */

import type { ReactElement } from "react";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { Button } from "../../atoms/Button";
import { ProgressBar } from "../../atoms/ProgressBar";
import { OptionGroup } from "./OptionGroup";
import { StepNavigation } from "./StepNavigation";
import { CalculatorStepOptionCards } from "./calculatorStepOptionCards";

/**
 * Renders the active step card.
 *
 * @param props - Step view model, answers, and navigation handlers.
 */
export function CalculatorStep(props: {
  flow: FlowViewModel;
  step: FlowViewModel["steps"][number];
  answers: FlowAnswers;
  quantityValues: Record<string, string>;
  quantityErrorBg: string;
  backLabelBg: string;
  nextLabelBg: string;
  canGoBack: boolean;
  canGoNext: boolean;
  onSelect: (groupId: string, optionId: string, exclusive: boolean) => void;
  onQuantity: (optionId: string, value: string | null) => void;
  onEscape: (escapeId: string) => void;
  onBack: () => void;
  onNext: () => void;
  offerShortcutLabelBg: string;
  onOfferShortcut: () => void;
}): ReactElement {
  const stepNumber = props.step.index + 1;
  return (
    <section className="calculator-step" aria-labelledby="calculator-step-title">
      <Button
        variant="text"
        type="button"
        className="calculator-offer-shortcut"
        onClick={props.onOfferShortcut}
      >
        {props.offerShortcutLabelBg}
      </Button>
      <p className="calculator-step__eyebrow">{props.flow.finalBg.eyebrowBg}</p>
      <ProgressBar
        current={stepNumber}
        total={props.flow.stepCount}
        ariaLabel={`${String(stepNumber)} / ${String(props.flow.stepCount)}`}
      />
      <h2 id="calculator-step-title" className="calculator-step__question" tabIndex={-1}>
        {props.step.questionBg}
      </h2>
      {props.step.hintBg !== undefined ? (
        <p className="calculator-step__hint">{props.step.hintBg}</p>
      ) : null}
      {props.step.groups.map((group) => (
        <OptionGroup key={group.id} group={group} questionBg={props.step.questionBg}>
          <CalculatorStepOptionCards
            group={group}
            step={props.step}
            answers={props.answers}
            quantityValues={props.quantityValues}
            quantityErrorBg={props.quantityErrorBg}
            onSelect={props.onSelect}
            onQuantity={props.onQuantity}
          />
        </OptionGroup>
      ))}
      {props.step.escape !== undefined ? (
        <div
          className={`calculator-escape${
            props.answers.escapes.includes(props.step.escape.id)
              ? " calculator-escape--selected"
              : ""
          }`}
        >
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
        {...(!props.canGoNext && props.step.nextHintBg !== undefined
          ? { nextHint: props.step.nextHintBg }
          : {})}
        onBack={props.onBack}
        onNext={props.onNext}
      />
    </section>
  );
}
