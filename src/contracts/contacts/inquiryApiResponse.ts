/**
 * @file JSON shape for POST /api/inquiry responses.
 */

/**
 * Parsed inquiry API JSON body (success or error).
 */
export type InquiryApiResponse = {
  /** Machine-oriented outcome code. */
  message?: string;
  /** Per-field validation codes when present. */
  fieldErrors?: Record<string, string>;
};

/**
 * Narrows unknown JSON from fetch to {@link InquiryApiResponse}.
 *
 * @param raw - Parsed response body.
 * @returns Normalised API fields when the body is an object.
 * @throws {Error} When the body is not a JSON object.
 */
export function parseInquiryApiResponse(raw: unknown): InquiryApiResponse {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Inquiry API response must be a JSON object");
  }
  const record = raw as Record<string, unknown>;
  const result: InquiryApiResponse = {};
  if (record["message"] !== undefined) {
    if (typeof record["message"] !== "string") {
      throw new Error("Inquiry API message must be a string when present");
    }
    result.message = record["message"];
  }
  if (record["fieldErrors"] !== undefined) {
    if (
      typeof record["fieldErrors"] !== "object" ||
      record["fieldErrors"] === null
    ) {
      throw new Error("Inquiry API fieldErrors must be an object when present");
    }
    const fieldErrors: Record<string, string> = {};
    for (const [key, value] of Object.entries(
      record["fieldErrors"] as Record<string, unknown>,
    )) {
      if (typeof value !== "string") {
        throw new Error(`Inquiry API fieldErrors.${key} must be a string`);
      }
      fieldErrors[key] = value;
    }
    result.fieldErrors = fieldErrors;
  }
  return result;
}
