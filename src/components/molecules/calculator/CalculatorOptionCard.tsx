/**
 * @file choice or toggle option card with shared layout.
 */

import type { ReactElement } from "react";
import type { OptionViewModel } from "@/contracts/calculator/viewModels";
import { OptionButton } from "../../atoms/OptionButton";
import { OptionCardMain } from "./OptionCardMain";

/**
 * Renders a choice or toggle option card.
 *
 * @param props - Option view model, variant, and selection handler.
 */
export function CalculatorOptionCard(props: {
  option: OptionViewModel;
  selected: boolean;
  variant: "choice" | "toggle";
  mode?: "action" | "radio";
  onActivate: () => void;
}): ReactElement {
  const { option } = props;
  const buttonMode =
    props.variant === "toggle" ? "toggle" : (props.mode ?? "radio");
  const checkClass =
    props.variant === "toggle"
      ? "calculator-option__check calculator-option__check--square"
      : "calculator-option__check";

  return (
    <div
      className={`calculator-option${props.selected ? " calculator-option--selected" : ""}`}
    >
      <OptionButton
        mode={buttonMode}
        selected={props.selected}
        onClick={props.onActivate}
      >
        <OptionCardMain option={option} />
        <span className={checkClass} aria-hidden />
      </OptionButton>
    </div>
  );
}
