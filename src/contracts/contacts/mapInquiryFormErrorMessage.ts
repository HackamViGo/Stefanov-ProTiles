/**
 * @file maps inquiry API outcomes to visitor-facing form copy.
 */

import type { InquiryFormLabels } from "./inquiryFormLabels";

/** Normalised inquiry POST outcome for UI mapping. */
export type InquiryFormSubmitOutcome = {
  /** HTTP response ok flag. */
  ok: boolean;
  /** HTTP status code. */
  status: number;
  /** Logic message code when present. */
  message?: string;
  /** Field-level validation codes when present. */
  fieldErrors?: Record<string, string>;
};

/**
 * Chooses form-level and field error copy after an inquiry POST.
 *
 * @param outcome - Parsed API response metadata.
 * @param labels - Copy from Data via Logic.
 * @returns Form banner text and per-field errors for the organism.
 */
export function mapInquiryFormErrorMessage(
  outcome: InquiryFormSubmitOutcome,
  labels: InquiryFormLabels,
): { formError: string | null; fieldErrors: Record<string, string> } {
  if (outcome.status === 503 && outcome.message === "not_configured") {
    return {
      formError: labels.notConfiguredMessage,
      fieldErrors: {},
    };
  }
  if (outcome.message === "delivery_failed") {
    return { formError: labels.deliveryFailedMessage, fieldErrors: {} };
  }
  if (outcome.message === "delivery_timeout") {
    return { formError: labels.deliveryTimeoutMessage, fieldErrors: {} };
  }
  if (!outcome.ok) {
    const fieldErrors = outcome.fieldErrors ?? {};
    const hasFieldErrors = Object.keys(fieldErrors).length > 0;
    if (hasFieldErrors) {
      return { formError: null, fieldErrors };
    }
    return { formError: labels.requiredError, fieldErrors: {} };
  }
  return { formError: null, fieldErrors: {} };
}
