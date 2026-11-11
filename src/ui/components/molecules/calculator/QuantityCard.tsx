/**
 * @file quantity option with revealable number field.
 */
"use client";

import type { FocusEvent, ReactElement } from "react";
import { useEffect, useRef } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  FlowViewModel,
  OptionViewModel,
} from "@/contracts/calculator/viewModels";
import { optionCardNudge } from "./calculatorOptionNudge";
import { shouldUnmarkQuantityOnBlur } from "@/contracts/calculator/quantityBlur";
import { Badge } from "../../atoms/Badge";
import { NumberField } from "../../atoms/NumberField";
import { OptionButton } from "../../atoms/OptionButton";
import { calculatorOptionWrapClass } from "./calculatorOptionWrapClass";

const QUANTITY_UNMARK_MS = 250;

function QuantityCardMeta(props: {
  option: OptionViewModel;
}): ReactElement | null {
  if (
    props.option.priceHintBg === undefined &&
    props.option.badge === undefined
  ) {
    return null;
  }
  return (
    <>
      {props.option.priceHintBg !== undefined ? (
        <span className="calculator-option__meta">
          <span className="calculator-option__hint">
            {props.option.priceHintBg}
          </span>
        </span>
      ) : null}
      {props.option.badge !== undefined ? (
        <span className="calculator-option__meta">
          <Badge variant={props.option.badge}>
            {props.option.badgeLabelBg ?? props.option.badge}
          </Badge>
        </span>
      ) : null}
    </>
  );
}

function FieldAlert(props: { message: string }): ReactElement {
  return (
    <p className="calculator-option__error" role="alert">
      {props.message}
    </p>
  );
}
/**
 * Renders a quantity card with expandable input.
 *
 * @param props - Selection, value string, and change handler.
 */
function QuantityCard(props: {
  option: OptionViewModel;
  value: string;
  selected: boolean;
  quantityErrorBg: string;
  requiredErrorBg?: string;
  onChange: (value: string | null) => void;
}): ReactElement {
  const fieldId = `calculator-qty-${props.option.id}`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const parsed = Number.parseFloat(props.value);
  const invalid =
    props.selected &&
    props.value !== "" &&
    (!Number.isFinite(parsed) || parsed <= 0);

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
      className={calculatorOptionWrapClass({
        selected: props.selected,
        requiredError: props.requiredErrorBg !== undefined,
      })}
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
          <span className="calculator-option__title">
            {props.option.titleBg}
          </span>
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
            <span className="calculator-option__unit">
              {props.option.unitLabelBg}
            </span>
          ) : null}
          {invalid ? <FieldAlert message={props.quantityErrorBg} /> : null}
        </div>
      ) : null}
      {props.requiredErrorBg !== undefined ? (
        <FieldAlert message={props.requiredErrorBg} />
      ) : null}
    </div>
  );
}

/**
 * Quantity cards for one step group.
 *
 * @param props - Group, values, and change handler.
 */
export function CalculatorQuantityCards(props: {
  group: FlowViewModel["steps"][number]["groups"][number];
  answers: FlowAnswers;
  quantityValues: Record<string, string>;
  quantityErrorBg: string;
  showNudge: boolean;
  nudgePromptBg?: string;
  onQuantityAction: (optionId: string, value: string | null) => void;
}): ReactElement {
  return (
    <>
      {props.group.options.map((option) => {
        if (option.kind !== "quantity") {
          return null;
        }
        const { selected, requiredErrorBg } = optionCardNudge({
          group: props.group,
          option,
          answers: props.answers,
          quantityValues: props.quantityValues,
          showNudge: props.showNudge,
          ...(props.nudgePromptBg !== undefined
            ? { nudgePromptBg: props.nudgePromptBg }
            : {}),
        });
        return (
          <QuantityCard
            key={option.id}
            option={option}
            selected={selected}
            value={props.quantityValues[option.id] ?? ""}
            quantityErrorBg={props.quantityErrorBg}
            {...(requiredErrorBg !== undefined ? { requiredErrorBg } : {})}
            onChange={(value) => {
              props.onQuantityAction(option.id, value);
            }}
          />
        );
      })}
    </>
  );
}
