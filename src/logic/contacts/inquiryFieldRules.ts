/**
 * @file length and format rules for inquiry payloads.
 */

/** Maximum JSON body size accepted at the API door. */
export const INQUIRY_MAX_BODY_BYTES = 131_072;

export const INQUIRY_FIELD_LIMITS = {
  name: 120,
  phone: 32,
  email: 254,
  location: 200,
  message: 8_000,
  calculatorAnswersJson: 65_536,
  calculatorClientTotal: 64,
  companyWebsite: 256,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates email shape and length for inquiry submissions.
 *
 * @param value - Email field.
 * @returns Whether the value is a plausible email shape.
 */
export function isPlausibleInquiryEmail(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= INQUIRY_FIELD_LIMITS.email &&
    EMAIL_PATTERN.test(trimmed)
  );
}

/**
 * Validates phone length and digit count for inquiry submissions.
 *
 * @param value - Phone field.
 * @returns Whether the value contains enough digits for a callback number.
 */
export function isPlausibleInquiryPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 8 && value.length <= INQUIRY_FIELD_LIMITS.phone;
}

/**
 * Compares a field against a configured maximum length.
 *
 * @param value - Field text.
 * @param max - Maximum allowed length.
 * @returns Whether the value respects the limit.
 */
export function isWithinInquiryFieldLimit(value: string, max: number): boolean {
  return value.length <= max;
}
