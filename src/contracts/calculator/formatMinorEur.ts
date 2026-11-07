/**
 * @file EUR formatting for calculator offer lines.
 */

const eurFormatter = new Intl.NumberFormat("bg-BG", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats minor currency units as EUR.
 *
 * @param amountMinor - Amount in cents.
 * @returns Formatted EUR string.
 */
export function formatMinorEur(amountMinor: number): string {
  return eurFormatter.format(amountMinor / 100);
}
