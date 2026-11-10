/**
 * @file calculator status badge atom.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Static badge for inspection, quotation, included, or gift.
 *
 * @param props - Variant and label.
 */
export function Badge(props: {
  variant: "inspection" | "quotation" | "included" | "gift";
  children: ReactNode;
}): ReactElement {
  return (
    <span className={`calculator-badge calculator-badge--${props.variant}`}>
      {props.children}
    </span>
  );
}
