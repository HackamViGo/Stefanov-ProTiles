/**
 * @file quantity option with revealable number field.
 */
"use client";

import type { FocusEvent, ReactElement } from "react";
import { useEffect, useRef } from "react";
import type { OptionViewModel } from "@/contracts/calculator/viewModels";
import { shouldUnmarkQuantityOnBlur } from "@/contracts/calculator/quantityBlur";
import { NumberField } from "../../atoms/NumberField";
import { QuantityCardMeta } from "./QuantityCardMeta";
import { OptionButton } from "../../atoms/OptionButton";

const QUANTITY_UNMARK_MS = 250;

/**
 * Renders a quantity card with expandable input.
 *
 * @param props - Selection, value string, and change handler.
 */
export function QuantityCard(props: {
  option: OptionViewModel;
  value: string;
  selected: boolean;
  quantityErrorBg: string;
  onChange: (value: string | null) => void;
}): ReactElement {
  const fieldId = `calculator-qty-${props.option.id}`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const parsed = Number.parseFloat(props.value);
  const invalid =
    props.selected && props.value !== "" && (!Number.isFinite(parsed) || parsed <= 0);

  useEffect(() => {
    if (props.selected) {
      inputRef.current?.focus();
    }
  }, [props.selected]);

  const handleFieldBlur = (event: FocusEvent<HTMLInputElement>): void => {
    const wrap = wrapRef.current;
    window.setTimeout(() => {
      if (wrap?.contains(document.activeElement)) {
        return;
      }
      if (shouldUnmarkQuantityOnBlur(event.target.value)) {
        props.onChange(null);
      }
    }, QUANTITY_UNMARK_MS);
  };

  return (
    <div
      ref={wrapRef}
      className={`calculator-option${props.selected ? " calculator-option--selected" : ""}`}
      data-calculator-qty-wrap={props.option.id}
    >
      <OptionButton
        mode="toggle"
        selected={props.selected}
        ariaExpanded={props.selected}
        ariaControls={fieldId}
        onClick={() => {
          if (props.selected) {
            props.onChange(null);
            return;
          }
          props.onChange(props.value);
        }}
      >
        <span className="calculator-option__main">
          <span className="calculator-option__title">{props.option.titleBg}</span>
          <QuantityCardMeta option={props.option} />
        </span>
        <span
          className="calculator-option__check calculator-option__check--square"
          aria-hidden
        />
      </OptionButton>
      {props.selected ? (
        <div className="calculator-option__field" id={fieldId}>
          <NumberField
            inputRef={inputRef}
            value={props.value}
            step={props.option.step ?? 1}
            ariaLabel={props.option.titleBg}
            invalid={invalid}
            onChange={(next) => {
              props.onChange(next);
            }}
            onBlur={handleFieldBlur}
          />
          {props.option.unitLabelBg !== undefined ? (
            <span className="calculator-option__unit">{props.option.unitLabelBg}</span>
          ) : null}
          {invalid ? (
            <p className="calculator-option__error" role="alert">
              {props.quantityErrorBg}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
