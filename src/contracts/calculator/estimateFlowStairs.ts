/**
 * @file stair tread billing (P13 / Q17b).
 */

import type { OptionDefinition } from "./flow";
import type { CalculatorCatalog, StairsPricingRules } from "./catalog";
import type { CalculatorCatalogItem } from "./estimateFlowTypes";

export { appendStairShapeSurchargeLines } from "./estimateFlowStairsSurcharge";

/**
 * Billable linear meters for one stair material line.
 *
 * @param treadCount - Number of treads.
 * @param treadWidth - Width of one tread in meters.
 * @param rules - Stair pricing rules from the catalog.
 * @returns Billable linear meters (treads × max(width, minimum)).
 */
export function stairTreadBillableLinearMeters(
  treadCount: number,
  treadWidth: number | undefined,
  rules: StairsPricingRules,
): number {
  if (treadCount <= 0) {
    return 0;
  }
  if (treadWidth === undefined || treadWidth <= 0) {
    return 0;
  }
  const billableWidth = Math.max(
    treadWidth,
    rules.minimumBillableMetersPerTread,
  );
  return treadCount * billableWidth;
}

/**
 * Whether an option uses stair tread billing.
 *
 * @param catalog - Catalog snapshot with stair rules.
 * @param item - Matching catalog row.
 * @param option - Flow option definition.
 * @returns True when P13 billing applies.
 */
export function usesStairTreadBilling(
  catalog: CalculatorCatalog,
  item: CalculatorCatalogItem,
  option: OptionDefinition,
): boolean {
  return (
    catalog.stairs !== undefined &&
    option.quantityFrom === "treadCount" &&
    item.unit === "linear_m" &&
    option.catalogCode !== undefined
  );
}

