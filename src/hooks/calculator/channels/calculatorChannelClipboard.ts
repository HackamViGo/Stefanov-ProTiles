/**
 * @file clipboard fallback when opening Viber from the final screen.
 */

/**
 * Copies text for the user when Viber cannot prefill the message.
 *
 * @param text - Summary to copy.
 * @param copyConfirmBg - Alert/prompt copy from Data.
 */
export async function copyCalculatorChannelSummary(
  text: string,
  copyConfirmBg: string,
): Promise<void> {
  if (typeof navigator !== "undefined" && "clipboard" in navigator) {
    try {
      await navigator.clipboard.writeText(text);
      window.alert(copyConfirmBg);
      return;
    } catch {
      window.prompt(copyConfirmBg, text);
      return;
    }
  }
  window.prompt(copyConfirmBg, text);
}
