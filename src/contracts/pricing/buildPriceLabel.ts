/**
 * @file catalog row price cell for price list and calculator (SPEC C8-6, P3).
 */

import type { CatalogItem } from "./catalogSchema";
import type { PricingDisplayLabels } from "./displayLabelsSchema";
import type { ResolvedBadge } from "./resolveBadge";
import { formatMinorEur } from "./formatMinorEur";
import { resolveBadge } from "./resolveBadge";

/**
 * Formats cents with the catalog „от“ prefix (SPEC C8-6).
 *
 * @param amountMinor - Amount in euro cents.
 * @param labels - Display label bundle.
 * @returns Prefixed amount text such as `от 1500 €`.
 */
export function formatFromPrefixedEur(
  amountMinor: number,
  labels: PricingDisplayLabels,
): string {
  return `${labels.catalog.prefixFrom}${formatMinorEur(amountMinor)}`;
}

/** Shared price column content for one catalog row. */
export type BuiltPriceLabel =
  | {
      mode: "amount";
      text: string;
    }
  | {
      mode: "badge";
      variant: ResolvedBadge["variant"];
      label: string;
    }
  | {
      mode: "catalogLabel";
      text: string;
      variant: ResolvedBadge["variant"];
      label: string;
    };

function formatUnitAmount(
  item: CatalogItem & { amountMinor: number },
  labels: PricingDisplayLabels,
  amountText: string,
): BuiltPriceLabel {
  if (item.unit === "fixed") {
    return { mode: "amount", text: amountText };
  }
  const unitLabel = labels.units[item.unit];
  return {
    mode: "amount",
    text: `${amountText}${labels.catalog.perUnitSeparator}${unitLabel}`,
  };
}

function catalogBgBadge(
  item: CatalogItem,
  labels: PricingDisplayLabels,
  badge: ResolvedBadge | null,
): ResolvedBadge {
  if (badge !== null) {
    return badge;
  }
  return {
    variant: "quotation",
    label: labels.catalog.quotationRequired,
  };
}

function catalogLabelPrice(
  item: CatalogItem & { laborPriceCatalogBg: string },
  labels: PricingDisplayLabels,
  badge: ResolvedBadge | null,
): BuiltPriceLabel {
  const resolved = catalogBgBadge(item, labels, badge);
  return {
    mode: "catalogLabel",
    text: item.laborPriceCatalogBg,
    variant: resolved.variant,
    label: resolved.label,
  };
}

/**
 * Builds the price column for one catalog row on the price list (multiplier 1).
 *
 * @param item - Public catalog row.
 * @param labels - Display label bundle.
 * @returns Amount text, badge, or catalog override label.
 */
export function buildPriceLabel(
  item: CatalogItem,
  labels: PricingDisplayLabels,
): BuiltPriceLabel {
  const badge = resolveBadge(item, labels);

  if (item.laborPriceCatalogBg !== undefined) {
    return catalogLabelPrice(
      { ...item, laborPriceCatalogBg: item.laborPriceCatalogBg },
      labels,
      badge,
    );
  }

  switch (item.laborPriceKind) {
    case "priced":
    case "from_price": {
      const amountText =
        item.laborPriceKind === "from_price"
          ? formatFromPrefixedEur(item.amountMinor, labels)
          : formatMinorEur(item.amountMinor);
      return formatUnitAmount(item, labels, amountText);
    }
    case "included_in_package":
    case "complimentary_labor":
    case "inspection_required":
    case "quotation_required": {
      const resolvedBadge = badge as ResolvedBadge;
      return {
        mode: "badge",
        variant: resolvedBadge.variant,
        label: resolvedBadge.label,
      };
    }
  }
}
