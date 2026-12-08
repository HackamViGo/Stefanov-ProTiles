/**
 * @file calculator v2 status badge atom.
 */

import type { ReactElement, ReactNode } from "react";

/** Calculator offer and line-status badge variants. */
export type StatusBadgeVariant =
  "inspection" | "quotation" | "included" | "gift";

/**
 * Offer, site-visit, or line-status label.
 *
 * @param props - Variant and visible label.
 */
export function StatusBadge(props: {
  variant: StatusBadgeVariant;
  children: ReactNode;
}): ReactElement {
  return (
    <span className={`calculator-badge calculator-badge--${props.variant}`}>
      {props.children}
    </span>
  );
}
