/**
 * @file choice or toggle option card with shared layout.
 */

import type { ReactElement } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  FlowViewModel,
  OptionViewModel,
} from "@/contracts/calculator/viewModels";
import { optionCardNudge } from "./calculatorOptionNudge";
import { Badge } from "../../atoms/Badge";
import { OptionButton } from "../../atoms/OptionButton";
import { calculatorOptionWrapClass } from "./calculatorOptionWrapClass";

function optionCardMeta(option: OptionViewModel): ReactElement | null {
  if (option.priceHintBg === undefined && option.badge === undefined) {
    return null;
  }
  return (
    <span className="calculator-option__meta">
      {option.priceHintBg !== undefined ? (
        <span className="calculator-option__hint">{option.priceHintBg}</span>
      ) : null}
      {option.badge !== undefined ? (
        <Badge variant={option.badge}>
          {option.badgeLabelBg ?? option.badge}
        </Badge>
      ) : null}
    </span>
  );
}

/**
 * Renders a choice or toggle option card.
 *
 * @param props - Option view model, variant, and selection handler.
 */
function CalculatorOptionCard(props: {
  option: OptionViewModel;
  selected: boolean;
  variant: "choice" | "toggle";
  mode?: "action" | "radio";
  requiredErrorBg?: string;
  onActivate: () => void;
}): ReactElement {
  const { option } = props;
  const buttonMode =
    props.variant === "toggle" ? "toggle" : (props.mode ?? "radio");
  const checkClass = `calculator-option__check${props.variant === "toggle" ? " calculator-option__check--square" : ""}`;
  return (
    <div
      className={calculatorOptionWrapClass({
        selected: props.selected,
        requiredError: props.requiredErrorBg !== undefined,
      })}
    >
      <OptionButton
        mode={buttonMode}
        selected={props.selected}
        onClick={props.onActivate}
      >
        <span className="calculator-option__main">
          <span className="calculator-option__title">{option.titleBg}</span>
          {option.descriptionBg !== undefined ? (
            <span className="calculator-option__description">
              {option.descriptionBg}
            </span>
          ) : null}
          {optionCardMeta(option)}
        </span>
        <span className={checkClass} aria-hidden />
      </OptionButton>
      {props.requiredErrorBg !== undefined ? (
        <p className="calculator-option__error" role="alert">
          {props.requiredErrorBg}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Choice and toggle cards for one step group.
 *
 * @param props - Group, answers, and selection handler.
 */
export function CalculatorChoiceCards(props: {
  group: FlowViewModel["steps"][number]["groups"][number];
  step: FlowViewModel["steps"][number];
  answers: FlowAnswers;
  quantityValues: Record<string, string>;
  showNudge: boolean;
  nudgePromptBg?: string;
  onSelect: (groupId: string, optionId: string, exclusive: boolean) => void;
}): ReactElement {
  return (
    <>
      {props.group.options.map((option) => {
        if (option.kind !== "choice" && option.kind !== "toggle") {
          return null;
        }
        const { selected, requiredErrorBg } = optionCardNudge({
          group: props.group,
          option,
          answers: props.answers,
          quantityValues: props.quantityValues,
          showNudge: props.showNudge,
          ...(props.nudgePromptBg !== undefined
            ? { nudgePromptBg: props.nudgePromptBg }
            : {}),
        });
        return (
          <CalculatorOptionCard
            key={option.id}
            option={option}
            selected={selected}
            variant={option.kind}
            {...(option.kind === "choice"
              ? { mode: props.step.advance === "auto" ? "action" : "radio" }
              : {})}
            {...(requiredErrorBg !== undefined ? { requiredErrorBg } : {})}
            onActivate={() => {
              props.onSelect(
                props.group.id,
                option.id,
                props.group.mode === "exclusive",
              );
            }}
          />
        );
      })}
    </>
  );
}
