/**
 * @file class names for calculator option wrappers.
 */

/**
 * Builds wrapper classes for a calculator option card.
 *
 * @param input - Selected and nudge-error flags.
 * @returns Space-separated class names.
 */
export function calculatorOptionWrapClass(input: {
  selected: boolean;
  requiredError: boolean;
}): string {
  return [
    "calculator-option",
    input.selected ? "calculator-option--selected" : "",
    input.requiredError ? "calculator-option--required-error" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
