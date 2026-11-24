/**
 * @file selectable calculator option control.
 */

import type { MouseEvent, ReactElement, ReactNode } from "react";

/**
 * Raw button used for calculator choice and toggle cards.
 *
 * @param props - Mode, selection, and click handler.
 */
export function OptionButton(props: {
  children: ReactNode;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  mode: "action" | "toggle" | "radio";
  selected?: boolean;
  disabled?: boolean;
  ariaExpanded?: boolean;
  ariaControls?: string;
  className?: string;
}): ReactElement {
  const selected = props.selected === true;
  const classes = `calculator-option__button ${props.className ?? ""}`.trim();
  const radio = props.mode === "radio";
  const toggle = props.mode === "toggle";
  return (
    <button
      type="button"
      className={classes}
      onClick={props.onClick}
      disabled={props.disabled === true}
      aria-pressed={toggle ? selected : undefined}
      role={radio ? "radio" : undefined}
      aria-checked={radio ? selected : undefined}
      aria-expanded={props.ariaExpanded}
      aria-controls={props.ariaControls}
    >
      {props.children}
    </button>
  );
}
