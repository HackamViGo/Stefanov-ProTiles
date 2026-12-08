/**
 * @file quantity field with unit affordance for calculator v2.
 */

import type { ChangeEvent, FocusEvent, ReactElement } from "react";

/**
 * Controlled decimal quantity field (text + inputMode decimal) and optional unit.
 *
 * @param props - Value, validation flag, and labels from the parent.
 */
export function QuantityInput(props: {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  unitLabel?: string;
  ariaLabel: string;
  invalid?: boolean;
  id?: string;
}): ReactElement {
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    props.onChange(event.target.value);
  };
  return (
    <div className="calculator-option__field">
      <input
        id={props.id}
        className="calculator-option__input"
        type="text"
        inputMode="decimal"
        value={props.value}
        onChange={handleChange}
        onBlur={props.onBlur}
        aria-label={props.ariaLabel}
        aria-invalid={props.invalid === true}
      />
      {props.unitLabel !== undefined ? (
        <span className="calculator-option__unit">{props.unitLabel}</span>
      ) : null}
    </div>
  );
}
