/**
 * @file calculator v2 status badge atom.
 */

import type { ReactElement, ReactNode } from "react";
import type { PricingBadgeVariant } from "@/contracts/pricing/resolveBadge";

/** Calculator offer and line-status badge variants. */
export type StatusBadgeVariant = PricingBadgeVariant;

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
    <span className={`status-badge status-badge--${props.variant}`}>
      {props.children}
    </span>
  );
}
