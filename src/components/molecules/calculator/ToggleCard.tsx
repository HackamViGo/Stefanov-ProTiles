/**
 * @file multiple-selection toggle card.
 */

import type { ReactElement } from "react";
import type { OptionViewModel } from "@/contracts/calculator/viewModels";
import { OptionButton } from "../../atoms/OptionButton";
import { OptionCardMain } from "./OptionCardMain";

/**
 * Renders a toggle option card.
 *
 * @param props - Option view model and toggle handler.
 */
export function ToggleCard(props: {
  option: OptionViewModel;
  selected: boolean;
  onToggle: () => void;
}): ReactElement {
  const { option } = props;
  return (
    <div
      className={`calculator-option${props.selected ? " calculator-option--selected" : ""}`}
    >
      <OptionButton mode="toggle" selected={props.selected} onClick={props.onToggle}>
        <OptionCardMain option={option} />
        <span
          className="calculator-option__check calculator-option__check--square"
          aria-hidden
        />
      </OptionButton>
    </div>
  );
}
