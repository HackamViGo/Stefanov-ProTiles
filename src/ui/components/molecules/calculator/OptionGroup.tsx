/**
 * @file calculator fieldset wrapper for options.
 */

import type { ReactElement, ReactNode } from "react";
import type { GroupViewModel } from "@/contracts/calculator/viewModels";
import { useCalculatorRadioGroupKeyboard } from "@/ui/hooks/calculator/workspace/useCalculatorRadioGroupKeyboard";

/**
 * Groups option cards with legend.
 *
 * @param props - Group metadata and children.
 */
export function OptionGroup(props: {
  group: GroupViewModel;
  questionBg: string;
  radioGroup: boolean;
  showValidationError?: boolean;
  children: ReactNode;
}): ReactElement {
  const legend =
    props.group.titleBg !== undefined ? (
      <legend className="calculator-group__title">{props.group.titleBg}</legend>
    ) : (
      <legend className="sr-only">{props.questionBg}</legend>
    );
  const count = props.group.options.length;
  const thirds =
    count === 3 || count === 6 ? " calculator-options--thirds" : "";
  const groupClass =
    props.showValidationError === true
      ? "calculator-group calculator-group--error"
      : "calculator-group";
  const radioKeyboard = useCalculatorRadioGroupKeyboard(props.children);
  const exclusive = props.radioGroup;
  return (
    <fieldset className={groupClass}>
      {legend}
      <div
        className={`calculator-options${thirds}`}
        {...(exclusive
          ? {
              role: "radiogroup",
              "aria-label": props.group.titleBg ?? props.questionBg,
              ref: radioKeyboard.ref,
              onKeyDown: radioKeyboard.onKeyDown,
            }
          : {})}
      >
        {props.children}
      </div>
    </fieldset>
  );
}
