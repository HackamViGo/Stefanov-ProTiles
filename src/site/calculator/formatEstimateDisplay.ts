/**
 * @file formats calculator estimates for display.
 */

import { loadPricingDisplayLabels } from "../pricing/loadPricingDisplayLabels";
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
 *
 * @param amountMinor - Amount in minor currency units (cents).
 * @returns Locale-formatted EUR string.
 */
export function formatMinorEur(amountMinor: number): string {
  return eurFormatter.format(amountMinor / 100);
}

/**
 * Formats one estimate line for the summary table.
 *
 * @param line - Estimate line with labor pricing kind.
 * @returns Code, label, and display price label for the row.
 */
export function formatEstimateLineDisplay(line: EstimateLineItem): {
  code: string;
  labelBg: string;
  priceLabel: string;
} {
  const labels = loadPricingDisplayLabels().estimate;
  const pricing = line.laborPricing;
  switch (pricing.kind) {
    case "priced":
    case "from_price":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel:
          pricing.kind === "from_price"
            ? `${labels.prefixFrom}${formatMinorEur(pricing.total.amountMinor)}`
            : formatMinorEur(pricing.total.amountMinor),
      };
    case "complimentary_labor":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: labels.complimentaryLabor,
      };
    case "included_in_package":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: labels.includedInPackage,
      };
    case "inspection_required":
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: labels.inspectionRequired,
      };
    case "quotation_required":
    default:
      return {
        code: line.code,
        labelBg: line.labelBg,
        priceLabel: labels.quotationRequired,
      };
  }
}

/**
 * Builds display rows and subtotal label for a pricing estimate.
 *
 * @param estimate - Pricing estimate with line items and summary.
 * @returns Table rows, formatted subtotal, quotation flag, and disclaimer.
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
 *
 * @param estimate - Pricing estimate whose lines are summed.
 * @returns Total priced labor in minor currency units.
 */
export function estimateLaborSubtotalMinor(estimate: PricingEstimate): number {
  return estimate.lineItems.reduce(
    (sum, line) => sum + lineSubtotalMinor(line),
    0,
  );
}
