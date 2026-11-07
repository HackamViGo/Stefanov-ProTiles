/**
 * @file calculator quantity input atom.
 */

import type { ChangeEvent, FocusEvent, ReactElement, Ref } from "react";

/**
 * Decimal number input for calculator quantities.
 *
 * @param props - Controlled string value and validation state.
 */
export function NumberField(props: {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  min?: number;
  step?: number;
  ariaLabel: string;
  invalid?: boolean;
  id?: string;
  inputRef?: Ref<HTMLInputElement>;
}): ReactElement {
  const {
    value,
    onChange,
    onBlur,
    min,
    step,
    ariaLabel,
    invalid,
    id,
    inputRef,
  } = props;
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onChange(event.target.value);
  };
  return (
    <input
      ref={inputRef}
      id={id}
      className="calculator-option__input"
      type="number"
      inputMode="decimal"
      value={value}
      onChange={handleChange}
      onBlur={onBlur}
      min={min ?? 0}
      step={step ?? 1}
      aria-label={ariaLabel}
      aria-invalid={invalid === true}
    />
  );
}
