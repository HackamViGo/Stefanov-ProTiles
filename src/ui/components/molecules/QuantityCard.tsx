/**
 * @file option card: SelectionBox + optional QuantityInput + StatusBadge.
 */

import type { MouseEvent, ReactElement } from "react";
import { QuantityInput } from "../atoms/QuantityInput";
import { SelectionBox } from "../atoms/SelectionBox";
import { StatusBadge, type StatusBadgeVariant } from "../atoms/StatusBadge";

function optionSurfaceClass(selected: boolean, errorMessage?: string): string {
  const classes = ["calculator-option"];
  if (selected) {
    classes.push("calculator-option--selected");
  }
  if (errorMessage !== undefined && errorMessage !== "") {
    classes.push("calculator-option--required-error");
  }
  return classes.join(" ");
}

function optionMainColumn(props: {
  title: string;
  description?: string;
  badgeVariant?: StatusBadgeVariant;
  badgeLabel?: string;
  priceHint?: string;
}): ReactElement {
  return (
    <span className="calculator-option__main">
      <span className="calculator-option__title">{props.title}</span>
      {props.description !== undefined ? (
        <span className="calculator-option__description">
          {props.description}
        </span>
      ) : null}
      {props.badgeLabel !== undefined && props.badgeVariant !== undefined ? (
        <span className="calculator-option__meta">
          <StatusBadge variant={props.badgeVariant}>
            {props.badgeLabel}
          </StatusBadge>
        </span>
      ) : null}
      {props.priceHint !== undefined ? (
        <span className="calculator-option__hint">{props.priceHint}</span>
      ) : null}
    </span>
  );
}

type QuantityCardProps = {
  title: string;
  description?: string;
  priceHint?: string;
  badgeVariant?: StatusBadgeVariant;
  badgeLabel?: string;
  mode: "radio" | "toggle";
  selected?: boolean;
  disabled?: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  quantityValue?: string;
  onQuantityChange?: (value: string) => void;
  quantityStep?: 0.1 | 1;
  quantityAriaLabel?: string;
  unitLabel?: string;
  quantityInvalid?: boolean;
  invalidQuantityMessage?: string;
  quantityInputId?: string;
};

function optionQuantityField(props: QuantityCardProps): ReactElement | null {
  if (props.quantityValue === undefined) {
    return null;
  }
  return (
    <QuantityInput
      value={props.quantityValue}
      onChange={props.onQuantityChange ?? (() => {})}
      step={props.quantityStep ?? 1}
      ariaLabel={props.quantityAriaLabel ?? props.title}
      {...(props.unitLabel !== undefined ? { unitLabel: props.unitLabel } : {})}
      {...(props.quantityInvalid === true ? { invalid: true } : {})}
      {...(props.quantityInputId !== undefined
        ? { id: props.quantityInputId }
        : {})}
    />
  );
}

function optionErrorMessage(message?: string): ReactElement | null {
  if (message === undefined || message === "") {
    return null;
  }
  return <p className="calculator-option__error">{message}</p>;
}

/**
 * Option card; shows QuantityInput when the option has a quantity.
 *
 * @param props - Selection copy, optional quantity control, and validation copy.
 */
export function QuantityCard(props: QuantityCardProps): ReactElement {
  const selected = props.selected === true;
  return (
    <div className={optionSurfaceClass(selected, props.invalidQuantityMessage)}>
      <SelectionBox
        mode={props.mode}
        selected={selected}
        onClick={props.onClick}
        {...(props.disabled === true ? { disabled: true } : {})}
      >
        {optionMainColumn(props)}
        <span
          className="calculator-option__check calculator-option__check--square"
          aria-hidden
        />
      </SelectionBox>
      {optionQuantityField(props)}
      {optionErrorMessage(props.invalidQuantityMessage)}
    </div>
  );
}
