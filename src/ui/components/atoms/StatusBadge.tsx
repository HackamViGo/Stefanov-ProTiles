/**
 * @file calculator v2 status badge atom.
 */

import type { ReactElement, ReactNode } from "react";
import type { PricingBadgeVariant } from "@/contracts/pricing/resolveBadge";

/** Calculator offer and line-status badge variants, including hub resume muted. */
export type StatusBadgeVariant = PricingBadgeVariant | "muted";

/**
 * Offer, site-visit, line-status, or muted hub-resume label.
 *
 * @param props - Variant (`muted` is grey until parent tile hover) and label.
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
