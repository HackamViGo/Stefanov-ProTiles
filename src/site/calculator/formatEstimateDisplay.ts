/**
 * @file UI-LOGIC-DATA.md — formats calculator estimates for display.
 */

import type { EstimateLineItem, PricingEstimate } from "./calculatorTypes";
import { lineSubtotalMinor } from "./estimateLineItems";

const eurFormatter = new Intl.NumberFormat("bg-BG", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats minor currency units as EUR.
 */
export function formatMinorEur(amountMinor: number): string {
  return eurFormatter.format(amountMinor / 100);
}

/**
 * Formats one estimate line for the summary table.
 */
export function formatEstimateLineDisplay(line: EstimateLineItem): {
  code: string;
  labelBg: string;
  priceLabel: string;
} {
  const pricing = line.laborPricing;
  switch (pricing.kind) {
    case "priced":
    case "from_price":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel:
          pricing.kind === "from_price"
            ? `от ${formatMinorEur(pricing.total.amountMinor)}`
            : formatMinorEur(pricing.total.amountMinor),
      };
    case "complimentary_labor":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: "подарък (труд)",
      };
    case "included_in_package":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: "включено в пакета",
      };
    case "inspection_required":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: "след оглед",
      };
    case "quotation_required":
    default:
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: "след оглед / оферта",
      };
  }
}

/**
 * Builds display rows and subtotal label for a pricing estimate.
 */
export function formatPricingEstimateDisplay(estimate: PricingEstimate): {
  lines: { code: string; labelBg: string; priceLabel: string }[];
  subtotalLabel: string;
  requiresQuotation: boolean;
  disclaimerBg: string;
} {
  return {
    lines: estimate.lineItems.map(formatEstimateLineDisplay),
    subtotalLabel: formatMinorEur(estimate.summary.laborSubtotalMinor),
    requiresQuotation: estimate.summary.requiresQuotation,
    disclaimerBg: estimate.summary.disclaimerBg,
  };
}

/**
 * Returns labor subtotal in minor units (for tests and diagnostics).
 */
export function estimateLaborSubtotalMinor(estimate: PricingEstimate): number {
  return estimate.lineItems.reduce(
    (sum, line) => sum + lineSubtotalMinor(line),
    0,
  );
}
