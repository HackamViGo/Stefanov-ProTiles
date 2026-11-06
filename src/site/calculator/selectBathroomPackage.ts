/**
 * @file maps bathroom floor area to catalog package codes.
 */

import type { BathroomPackageCode } from "./calculatorTypes";

/**
 * Selects a bathroom package code from floor area bands.
 *
 * @param floorAreaM2 - User-entered bathroom floor area in square meters.
 * @returns B01, B06, or B07 per area thresholds (B07 requires quotation).
 */
export function selectBathroomPackageCode(
  floorAreaM2: number,
): BathroomPackageCode {
  if (floorAreaM2 <= 4) return "B01";
  if (floorAreaM2 <= 6) return "B06";
  return "B07";
}
