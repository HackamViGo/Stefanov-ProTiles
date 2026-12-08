/**
 * @file quantity field with unit affordance for calculator v2.
 */

import type { ChangeEvent, ReactElement } from "react";

/**
 * Controlled numeric quantity input and optional unit label.
 *
 * @param props - Value, step, validation, and labels from the parent.
 */
export function QuantityInput(props: {
  value: string;
  onChange: (value: string) => void;
  step: 0.1 | 1;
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
        type="number"
        inputMode="decimal"
        value={props.value}
        onChange={handleChange}
        min={0}
        step={props.step}
        aria-label={props.ariaLabel}
        aria-invalid={props.invalid === true}
      />
      {props.unitLabel !== undefined ? (
        <span className="calculator-option__unit">{props.unitLabel}</span>
      ) : null}
    </div>
  );
}
