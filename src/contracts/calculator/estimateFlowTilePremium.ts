/**
 * @file tile format premium lines (P11). Gated until Q2a/Q2b.
 */

import type { EstimateLine } from "./estimateFlowTypes";

/**
 * Tile premium lines from bathroom step 3. No-op until catalog band area and T04 rate are closed (Q2a/b).
 *
 * @returns Always empty until owner closes Q2a/Q2b.
 */
export function collectTilePremiumLines(): EstimateLine[] {
  return [];
}
