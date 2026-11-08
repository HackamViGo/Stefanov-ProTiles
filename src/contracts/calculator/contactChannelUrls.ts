/**
 * @file WhatsApp, Viber, and tel URLs for calculator final channels (Q9).
 */

/**
 * Strips a public phone string to digits for `wa.me` (no leading +).
 *
 * @param phone - Raw env phone value.
 * @returns Digit-only international number or null.
 */
export function digitsForWaMe(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 ? digits : null;
}

/**
 * Builds an E.164 string with leading `+` when digits are valid.
 *
 * @param phone - Raw phone from env.
 * @returns Normalized E.164 or null.
 */
export function toE164Phone(phone: string): string | null {
  const trimmed = phone.trim();
  if (trimmed === "") {
    return null;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 8) {
    return null;
  }
  return trimmed.startsWith("+") ? `+${digits}` : `+${digits}`;
}

/**
 * Official WhatsApp click-to-chat URL with prefilled text.
 *
 * @param waDigits - International digits without `+`.
 * @param summaryText - Plain summary to URL-encode.
 * @returns wa.me href.
 */
export function buildWhatsAppClickUrl(
  waDigits: string,
  summaryText: string,
): string {
  const text = encodeURIComponent(summaryText);
  return `https://wa.me/${waDigits}?text=${text}`;
}

/**
 * `tel:` link for mobile dialers.
 *
 * @param e164 - Phone with leading `+`.
 * @returns tel href.
 */
export function buildTelUrl(e164: string): string {
  return `tel:${e164}`;
}

/**
 * Viber personal chat deep link (community pattern; fragile on desktop).
 *
 * @param e164 - Phone with leading `+`.
 * @returns viber scheme href.
 */
export function buildViberChatUrl(e164: string): string {
  return `viber://chat?number=${encodeURIComponent(e164)}`;
}
