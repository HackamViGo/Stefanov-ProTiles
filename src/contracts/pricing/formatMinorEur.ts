/**
 * @file EUR display with Bulgarian decimal comma (SPEC C8-11).
 */

/**
 * Formats integer cents as `{major} €` with a comma decimal separator.
 *
 * @param amountMinor - Amount in euro cents.
 * @returns Display string such as `38,4 €`.
 */
export function formatMinorEur(amountMinor: number): string {
  const major = amountMinor / 100;
  const hasFraction = amountMinor % 100 !== 0;
  const formatted = new Intl.NumberFormat("bg-BG", {
    useGrouping: false,
    minimumFractionDigits: hasFraction ? 1 : 0,
    maximumFractionDigits: 2,
  }).format(major);
  return `${formatted} €`;
}
