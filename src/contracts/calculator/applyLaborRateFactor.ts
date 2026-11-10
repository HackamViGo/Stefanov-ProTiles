/**
 * @file applies step laying-pattern multiplier to materialized amounts.
 */

/**
 * Scales a minor-unit labor amount by the step pattern factor.
 *
 * @param amountMinor - Base line amount in minor units.
 * @param laborRateFactor - Multiplier from laying pattern.
 * @returns Scaled amount or undefined when input is undefined.
 */
export function scaleAmountMinor(
  amountMinor: number | undefined,
  laborRateFactor: number,
): number | undefined {
  if (amountMinor === undefined) {
    return undefined;
  }
  return Math.round(amountMinor * laborRateFactor);
}
