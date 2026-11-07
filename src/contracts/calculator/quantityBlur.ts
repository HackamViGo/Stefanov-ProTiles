/**
 * @file pure quantity parse helpers for QuantityCard blur (Q13).
 */

/**
 * Whether the typed quantity string is a positive finite number.
 *
 * @param value - Raw input string from the quantity field.
 * @returns True when parseable and greater than zero.
 */
export function quantityHasPositiveValue(value: string): boolean {
  const parsed = Number.parseFloat(value);
  return value.trim() !== "" && Number.isFinite(parsed) && parsed > 0;
}

/**
 * Whether blur should un-mark an expanded quantity card (no positive value).
 *
 * @param value - Raw input string from the quantity field.
 * @returns True when the card should collapse on blur.
 */
export function shouldUnmarkQuantityOnBlur(value: string): boolean {
  return !quantityHasPositiveValue(value);
}
