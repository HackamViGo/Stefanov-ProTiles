/**
 * @file hub picker tile button for calculator v2.
 */

import type { MouseEvent, ReactElement, ReactNode } from "react";

/**
 * Square category tile control (hub picker).
 *
 * @param props - Click handler, disabled state, and tile content.
 */
export function BranchButton(props: {
  children: ReactNode;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  className?: string;
}): ReactElement {
  const disabled = props.disabled === true;
  const classes = [
    "button",
    "button--secondary",
    "calculator-category",
    disabled ? "calculator-category--disabled" : "",
    props.className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type="button"
      className={classes}
      disabled={disabled}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}
