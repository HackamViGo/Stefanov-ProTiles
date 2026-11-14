/**
 * @file validates calculator category query values.
 */

import { isBranchId } from "../../contracts/calculator/branchIds";
import type { BranchId } from "../../contracts/calculator/flow";

/**
 * Validates a calculator category query segment.
 *
 * @param value - Raw category search param.
 * @returns A branch id when valid; otherwise undefined.
 */
export function sanitizeCalculatorCategory(
  value: string | undefined,
): BranchId | undefined {
  if (value === undefined || !isBranchId(value)) {
    return undefined;
  }
  return value;
}
