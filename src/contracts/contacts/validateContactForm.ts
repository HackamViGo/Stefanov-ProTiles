/**
 * @file contact form required-field validation (K2-3).
 */

/** Raw field values from the contact form. */
export type ContactFormValues = {
  /** Visitor name. */
  name: string;
  /** Callback phone number. */
  phone: string;
  /** GDPR consent checkbox state. */
  consent: boolean;
};

/**
 * Returns per-field error codes for empty required inputs.
 *
 * @param values - Identity and consent from the form.
 * @returns Map of field name to `required`.
 */
export function validateContactFormRequired(
  values: ContactFormValues,
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  if (values.name.trim() === "") {
    fieldErrors["name"] = "required";
  }
  if (values.phone.trim() === "") {
    fieldErrors["phone"] = "required";
  }
  if (!values.consent) {
    fieldErrors["consent"] = "required";
  }
  return fieldErrors;
}
