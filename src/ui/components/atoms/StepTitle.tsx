/**
 * @file step question title for calculator v2.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Step question or title text supplied by the parent.
 *
 * @param props - Title copy and optional tab index for focus moves.
 */
export function StepTitle(props: {
  children: ReactNode;
  tabIndex?: number;
}): ReactElement {
  return (
    <p className="calculator-step__question" tabIndex={props.tabIndex}>
      {props.children}
    </p>
  );
}
