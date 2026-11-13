/**
 * @file allowlisted inquiry service category ids (matches content/contacts).
 */

/** Allowed `serviceCategory` values on the inquiry form. */
export const INQUIRY_SERVICE_CATEGORY_IDS = [
  "bathroom",
  "interior",
  "exterior",
  "stairs",
  "other",
] as const;

/** One allowlisted inquiry `serviceCategory` value. */
export type InquiryServiceCategoryId =
  (typeof INQUIRY_SERVICE_CATEGORY_IDS)[number];

/**
 * Checks a submitted category id against the allowlist.
 *
 * @param value - Raw category id from the client.
 * @returns Whether the value is an allowed category.
 */
export function isInquiryServiceCategoryId(value: string): boolean {
  return (INQUIRY_SERVICE_CATEGORY_IDS as readonly string[]).includes(value);
}
