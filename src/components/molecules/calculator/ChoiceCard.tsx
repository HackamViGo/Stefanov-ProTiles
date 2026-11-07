/**
 * @file exclusive or auto-advance choice card.
 */

import type { ReactElement } from "react";
import type { OptionViewModel } from "@/contracts/calculator/viewModels";
import { OptionButton } from "../../atoms/OptionButton";
import { OptionCardMain } from "./OptionCardMain";

/**
 * Renders a choice option card.
 *
 * @param props - Option view model and selection handler.
 */
export function ChoiceCard(props: {
  option: OptionViewModel;
  selected: boolean;
  mode: "action" | "radio";
  onSelect: () => void;
}): ReactElement {
  const { option } = props;
  return (
    <div
      className={`calculator-option${props.selected ? " calculator-option--selected" : ""}`}
    >
      <OptionButton
        mode={props.mode}
        selected={props.selected}
        onClick={props.onSelect}
      >
        <OptionCardMain option={option} />
        <span className="calculator-option__check" aria-hidden />
      </OptionButton>
    </div>
  );
}
