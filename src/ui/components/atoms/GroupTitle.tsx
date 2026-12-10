/**
 * @file group heading and helper for calculator v2 option groups.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Group title with optional helper directly beneath the title.
 *
 * @param props - Title copy, helper, and error flag for required groups.
 */
export function GroupTitle(props: {
  title: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
}): ReactElement {
  const groupClass =
    props.error === true ? "calculator-group calculator-group--error" : "";
  const helperClass =
    props.error === true
      ? "calculator-step__nav-hint calculator-step__nav-hint--error"
      : "calculator-step__nav-hint";
  return (
    <div className={groupClass}>
      <p className="calculator-group__title">{props.title}</p>
      {props.helperText !== undefined ? (
        <p className={helperClass}>{props.helperText}</p>
      ) : null}
    </div>
  );
}
