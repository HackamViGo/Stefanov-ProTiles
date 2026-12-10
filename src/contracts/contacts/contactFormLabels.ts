/**
 * @file contact form UI label contract (K5-1).
 */

/** Field and validation copy for the contacts form organism. */
export type ContactFormLabels = {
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
  /** Submit button label. */
  submitLabel: string;
  /** Placeholder for the service select. */
  servicePlaceholder: string;
  /** Message after valid submit when delivery is off (K3-2). */
  submitUnavailableBg: string;
  /** Message for empty required fields (K2-3). */
  requiredError: string;
  /** Message when consent is missing (K2-3). */
  consentError: string;
};
