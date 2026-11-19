/**
 * @file inquiry form UI label contract.
 */

/** Field and validation copy for the inquiry form organism. */
export type InquiryFormLabels = {
  /** Name field label. */
  nameLabel: string;
  /** Phone field label. */
  phoneLabel: string;
  /** Email field label. */
  emailLabel: string;
  /** Service category field label. */
  serviceLabel: string;
  /** Location field label. */
  locationLabel: string;
  /** Message field label. */
  messageLabel: string;
  /** Privacy consent checkbox label. */
  consentLabel: string;
  /** Submit button label when idle. */
  submitLabel: string;
  /** Submit button label while posting. */
  submittingLabel: string;
  /** Placeholder for the service select. */
  servicePlaceholder: string;
  /** Message shown after a successful submit. */
  successMessage: string;
  /** Message when the inquiry API is not configured. */
  notConfiguredMessage: string;
  /** Message when webhook delivery fails. */
  deliveryFailedMessage: string;
  /** Message when webhook delivery times out. */
  deliveryTimeoutMessage: string;
  /** Message when the browser cannot reach the inquiry API. */
  networkErrorMessage: string;
  /** Generic message for validation or transport errors. */
  requiredError: string;
  /** Message when consent is missing. */
  consentError: string;
};
