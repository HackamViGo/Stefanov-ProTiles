/**
 * @file option card: SelectionBox + optional QuantityInput + StatusBadge.
 */
"use client";

import { parseQuantityInput } from "@/contracts/calculator/answers";
import type { FocusEvent, MouseEvent, ReactElement } from "react";
import { useRef } from "react";
import { QuantityInput } from "../atoms/QuantityInput";
import { SelectionBox } from "../atoms/SelectionBox";
import { StatusBadge, type StatusBadgeVariant } from "../atoms/StatusBadge";

const quantityBlurFocusCheckMs = 250;

function optionSurfaceClass(selected: boolean): string {
  const classes = ["calculator-option"];
  if (selected) {
    classes.push("calculator-option--selected");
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
  onQuantityBlurClear?: () => void;
  quantityAriaLabel?: string;
  unitLabel?: string;
  quantityInvalid?: boolean;
  invalidQuantityMessage?: string;
  quantityInputId?: string;
  tabIndex?: number;
};

function optionErrorMessage(message?: string): ReactElement | null {
  if (message === undefined || message === "") {
    return null;
  }
  return <p className="calculator-option__error">{message}</p>;
}

function QuantityCardQuantityInput(props: {
  card: QuantityCardProps;
  selected: boolean;
  onBlur: (event: FocusEvent<HTMLInputElement>) => void;
}): ReactElement | null {
  const { card, onBlur, selected } = props;
  if (!selected || card.quantityValue === undefined) {
    return null;
  }
  return (
    <QuantityInput
      value={card.quantityValue}
      onChange={card.onQuantityChange ?? (() => {})}
      onBlur={onBlur}
      ariaLabel={card.quantityAriaLabel ?? card.title}
      {...(card.unitLabel !== undefined ? { unitLabel: card.unitLabel } : {})}
      {...(card.quantityInvalid === true ? { invalid: true } : {})}
      {...(card.quantityInputId !== undefined
        ? { id: card.quantityInputId }
        : {})}
    />
  );
}

/**
 * Option card; shows QuantityInput when selected and the option has a quantity.
 *
 * @param props - Selection copy, optional quantity control, and validation copy.
 */
export function QuantityCard(props: QuantityCardProps): ReactElement {
  const selected = props.selected === true;
  const wrapRef = useRef<HTMLDivElement>(null);

  const handleFieldBlur = (event: FocusEvent<HTMLInputElement>): void => {
    if (!selected) {
      return;
    }
    const wrap = wrapRef.current;
    window.setTimeout(() => {
      if (wrap?.contains(document.activeElement)) {
        return;
      }
      if (parseQuantityInput(event.target.value) === undefined) {
        props.onQuantityBlurClear?.();
      }
    }, quantityBlurFocusCheckMs);
  };

  return (
    <div ref={wrapRef} className={optionSurfaceClass(selected)}>
      <SelectionBox
        mode={props.mode}
        selected={selected}
        onClick={props.onClick}
        {...(props.disabled === true ? { disabled: true } : {})}
        {...(props.tabIndex !== undefined ? { tabIndex: props.tabIndex } : {})}
      >
        {optionMainColumn(props)}
        <span
          className="calculator-option__check calculator-option__check--square"
          aria-hidden
        />
      </SelectionBox>
      <QuantityCardQuantityInput
        card={props}
        selected={selected}
        onBlur={handleFieldBlur}
      />
      {optionErrorMessage(props.invalidQuantityMessage)}
    </div>
  );
}
