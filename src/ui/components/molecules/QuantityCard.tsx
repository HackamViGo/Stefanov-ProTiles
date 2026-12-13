/**
 * @file option card: SelectionBox + optional QuantityInput + StatusBadge.
 */
"use client";

import { parseQuantityInput } from "@/contracts/calculator/answers";
import type { BranchGroup, BranchOption } from "@/contracts/calculator/types";
import type {
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  RefObject,
} from "react";
import { memo, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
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
  branchGroup?: BranchGroup;
  branchOption?: BranchOption;
  onSelect?: (group: BranchGroup, option: BranchOption) => void;
  onDeselect?: (group: BranchGroup, option: BranchOption) => void;
  quantityValue?: string;
  onQuantityChange?: (
    group: BranchGroup,
    option: BranchOption,
    value: string,
  ) => void;
  onQuantityBlurClear?: (
    group: BranchGroup,
    option: BranchOption,
    raw: string,
  ) => void;
  onQuantityBlurCommit?: (
    group: BranchGroup,
    option: BranchOption,
    raw: string,
  ) => void;
  quantityAriaLabel?: string;
  unitLabel?: string;
  quantityInvalid?: boolean;
  invalidQuantityMessage?: string;
  quantityInputId?: string;
  tabIndex?: number;
};

function quantityBlurHandlers(card: QuantityCardProps): {
  group: BranchGroup;
  option: BranchOption;
  onClear?: QuantityCardProps["onQuantityBlurClear"];
  onCommit?: QuantityCardProps["onQuantityBlurCommit"];
} | null {
  if (card.branchGroup === undefined || card.branchOption === undefined) {
    return null;
  }
  return {
    group: card.branchGroup,
    option: card.branchOption,
    onClear: card.onQuantityBlurClear,
    onCommit: card.onQuantityBlurCommit,
  };
}

function runDeferredQuantityBlur(
  card: QuantityCardProps,
  raw: string,
  skipBlurCommitRef: { current: boolean },
  wrap: HTMLDivElement | null,
): void {
  if (skipBlurCommitRef.current) {
    skipBlurCommitRef.current = false;
    return;
  }
  if (wrap?.contains(document.activeElement)) {
    return;
  }
  const handlers = quantityBlurHandlers(card);
  if (handlers === null) {
    return;
  }
  if (parseQuantityInput(raw) === undefined) {
    handlers.onClear?.(handlers.group, handlers.option, raw);
    return;
  }
  handlers.onCommit?.(handlers.group, handlers.option, raw);
}

function isCheckSquareClick(
  card: QuantityCardProps,
  event: MouseEvent<HTMLButtonElement>,
): boolean {
  return (
    card.quantityValue !== undefined &&
    card.onDeselect !== undefined &&
    event.target instanceof Element &&
    event.target.closest(".calculator-option__check") !== null
  );
}

function pickOrDeselect(
  card: QuantityCardProps,
  action: "select" | "deselect",
): void {
  const group = card.branchGroup;
  const option = card.branchOption;
  const handler = action === "select" ? card.onSelect : card.onDeselect;
  if (group === undefined || option === undefined || handler === undefined) {
    return;
  }
  if (action === "deselect") {
    handler(group, option);
    return;
  }
  // WHY: sync re-render keeps input.focus() inside the user-gesture handler (#98, iOS).
  flushSync(() => {
    handler(group, option);
  });
}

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
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}): ReactElement | null {
  const { card, onBlur, onKeyDown, selected, inputRef } = props;
  if (!selected || card.quantityValue === undefined) {
    return null;
  }
  return (
    <QuantityInput
      ref={inputRef}
      value={card.quantityValue}
      onChange={(value) => {
        if (
          card.branchGroup !== undefined &&
          card.branchOption !== undefined &&
          card.onQuantityChange !== undefined
        ) {
          card.onQuantityChange(card.branchGroup, card.branchOption, value);
        }
      }}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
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
export const QuantityCard = memo(function QuantityCard(
  props: QuantityCardProps,
): ReactElement {
  const selected = props.selected === true;
  const wrapRef = useRef<HTMLDivElement>(null);
  const quantityInputRef = useRef<HTMLInputElement>(null);
  const blurTimerRef = useRef<number | null>(null);
  const skipBlurCommitRef = useRef(false);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current !== null) {
        clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
    };
  }, []);

  const clearBlurTimer = (): void => {
    if (blurTimerRef.current !== null) {
      clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
  };

  const handleFieldBlur = (event: FocusEvent<HTMLInputElement>): void => {
    if (!selected) {
      return;
    }
    clearBlurTimer();
    const wrap = wrapRef.current;
    const raw = event.target.value;
    blurTimerRef.current = window.setTimeout(() => {
      blurTimerRef.current = null;
      runDeferredQuantityBlur(props, raw, skipBlurCommitRef, wrap);
    }, quantityBlurFocusCheckMs);
  };

  const handleFieldKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();
    clearBlurTimer();
    const raw = event.currentTarget.value;
    if (parseQuantityInput(raw) === undefined) {
      return;
    }
    if (
      props.branchGroup !== undefined &&
      props.branchOption !== undefined &&
      props.onQuantityBlurCommit !== undefined
    ) {
      skipBlurCommitRef.current = true;
      props.onQuantityBlurCommit(props.branchGroup, props.branchOption, raw);
    }
    event.currentTarget.blur();
  };

  const handleSurfaceClick = (event: MouseEvent<HTMLButtonElement>): void => {
    if (selected && isCheckSquareClick(props, event)) {
      // WHY: a pending field blur must not write the cleared value back (C4.5-7).
      clearBlurTimer();
      pickOrDeselect(props, "deselect");
      return;
    }
    if (selected && props.quantityValue !== undefined) {
      quantityInputRef.current?.focus();
      return;
    }
    pickOrDeselect(props, "select");
    if (props.quantityValue !== undefined) {
      quantityInputRef.current?.focus();
    }
  };

  const showsQuantityField = selected && props.quantityValue !== undefined;
  const quantityInputId = props.quantityInputId;

  return (
    <div ref={wrapRef} className={optionSurfaceClass(selected)}>
      <SelectionBox
        mode={props.mode}
        selected={selected}
        onClick={handleSurfaceClick}
        {...(props.disabled === true ? { disabled: true } : {})}
        {...(props.tabIndex !== undefined ? { tabIndex: props.tabIndex } : {})}
        {...(showsQuantityField && quantityInputId !== undefined
          ? { ariaControls: quantityInputId }
          : {})}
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
        onKeyDown={handleFieldKeyDown}
        inputRef={quantityInputRef}
      />
      {optionErrorMessage(props.invalidQuantityMessage)}
    </div>
  );
});
