/**
 * @file quantity field with unit affordance for calculator v2.
 */

import {
  forwardRef,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
} from "react";

type QuantityInputProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  unitLabel?: string;
  ariaLabel: string;
  invalid?: boolean;
  id?: string;
};

/**
 * Controlled decimal quantity field (text + inputMode decimal) and optional unit.
 *
 * @param props - Value, validation flag, and labels from the parent.
 */
export const QuantityInput = forwardRef<HTMLInputElement, QuantityInputProps>(
  function QuantityInput(props, ref): ReactElement {
    const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
      props.onChange(event.target.value);
    };
    return (
      <div className="calculator-option__field">
        <input
          ref={ref}
          id={props.id}
          className="calculator-option__input"
          type="text"
          inputMode="decimal"
          value={props.value}
          onChange={handleChange}
          onBlur={props.onBlur}
          onKeyDown={props.onKeyDown}
          aria-label={props.ariaLabel}
          aria-invalid={props.invalid === true}
        />
        {props.unitLabel !== undefined ? (
          <span className="calculator-option__unit">{props.unitLabel}</span>
        ) : null}
      </div>
    );
  },
);
