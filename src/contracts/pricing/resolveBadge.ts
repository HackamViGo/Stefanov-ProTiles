/**
 * @file maps catalog badge kinds to StatusBadge variants (SPEC C8-5).
 */

import type { BadgeLaborKind, CatalogItem } from "./catalogSchema";
import type { PricingDisplayLabels } from "./displayLabelsSchema";
import { BADGE_LABOR_KINDS } from "./catalogKinds";

/** Status badge variants shared with the StatusBadge atom. */
export type PricingBadgeVariant =
  "inspection" | "quotation" | "included" | "gift";

/** Badge variant and visible label for a non-priced row. */
export type ResolvedBadge = {
  /** StatusBadge variant id. */
  variant: PricingBadgeVariant;
  /** Bulgarian badge text from pricing-display-labels.json. */
  label: string;
};

function isBadgeLaborKind(
  kind: CatalogItem["laborPriceKind"],
): kind is BadgeLaborKind {
  return (BADGE_LABOR_KINDS as readonly string[]).includes(kind);
}

/**
 * Returns `labels.catalog.*` badge copy for rows without a numeric price.
 *
 * @param item - Catalog row.
 * @param labels - Display label bundle.
 * @returns Badge variant and visible text, or null for priced rows.
 */
export function resolveBadge(
  item: CatalogItem,
  labels: PricingDisplayLabels,
): ResolvedBadge | null {
  if (!isBadgeLaborKind(item.laborPriceKind)) {
    return null;
  }
  switch (item.laborPriceKind) {
    case "included_in_package":
      return {
        variant: "included",
        label: labels.catalog.includedInPackage,
      };
    case "complimentary_labor":
      return {
        variant: "gift",
        label: labels.catalog.complimentaryLabor,
      };
    case "inspection_required":
      return {
        variant: "inspection",
        label: labels.catalog.inspectionRequired,
      };
    case "quotation_required":
      return {
        variant: "quotation",
        label: labels.catalog.quotationRequired,
      };
    default: {
      const _exhaustive: never = item.laborPriceKind;
      return _exhaustive;
    }
  }
}
