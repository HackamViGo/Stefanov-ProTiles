/**
 * @file UI-LOGIC-DATA.md — maps bathroom floor area to catalog package codes.
 */

import type { BathroomPackageCode } from "./calculatorTypes";

/**
 * Floor area boundaries: ≤4 → B01, >4–≤6 → B06, >6 → B07 (quotation).
 */
export function selectBathroomPackageCode(
  floorAreaM2: number,
): BathroomPackageCode {
  if (floorAreaM2 <= 4) return "B01";
  if (floorAreaM2 <= 6) return "B06";
  return "B07";
}
