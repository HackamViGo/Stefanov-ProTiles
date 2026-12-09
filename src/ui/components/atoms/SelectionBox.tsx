/**
 * @file selectable option surface for calculator v2.
 */

import type { MouseEvent, ReactElement, ReactNode } from "react";

/**
 * Clickable selection surface with radio or toggle semantics.
 *
 * @param props - Mode, selection state, and activation handler.
 */
export function SelectionBox(props: {
  children: ReactNode;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  mode: "radio" | "toggle";
  selected?: boolean;
  disabled?: boolean;
  ariaExpanded?: boolean;
  ariaControls?: string;
  tabIndex?: number;
  className?: string;
}): ReactElement {
  const isRadio = props.mode === "radio";
  const isSelected = props.selected === true;
  const interaction = isRadio
    ? ({ role: "radio" as const, "aria-checked": isSelected } as const)
    : ({ "aria-pressed": isSelected } as const);
  return (
    <button
      type="button"
      className={`calculator-option__button ${props.className ?? ""}`.trim()}
      onClick={props.onClick}
      disabled={props.disabled === true}
      aria-expanded={props.ariaExpanded}
      {...(props.ariaControls !== undefined
        ? { "aria-controls": props.ariaControls }
        : {})}
      tabIndex={props.tabIndex}
      {...interaction}
    >
      {props.children}
    </button>
  );
}
