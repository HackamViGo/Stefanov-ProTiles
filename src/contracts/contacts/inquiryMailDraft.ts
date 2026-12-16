/**
 * @file builds the prefilled inquiry mail from the form values (K3-1).
 */

import type { MailDraft } from "./contactChannels";
import type { ContactFormLabels } from "./contactFormLabels";

/** Form values that go into the inquiry mail. */
export type InquiryValues = {
  /** Visitor name. */
  name: string;
  /** Visitor phone. */
  phone: string;
  /** Visitor email, may be empty. */
  email: string;
  /** Label of the chosen service, may be empty. */
  serviceLabel: string;
  /** City or quarter, may be empty. */
  location: string;
  /** Project description; holds the calculation text after a hand-off. */
  message: string;
};

/**
 * Builds the subject and body of the inquiry mail. Empty optional values are
 * left out; the message follows after a blank line.
 *
 * @param values - Trimmed form values.
 * @param labels - Field labels from contacts.json.
 * @param subject - Mail subject from contacts.json.
 * @returns Subject and plain-text body.
 */
export function buildInquiryMailDraft(
  values: InquiryValues,
  labels: ContactFormLabels,
  subject: string,
): MailDraft {
  const rows: [string, string][] = [
    [labels.nameLabel, values.name],
    [labels.phoneLabel, values.phone],
    [labels.emailLabel, values.email],
    [labels.serviceLabel, values.serviceLabel],
    [labels.locationLabel, values.location],
  ];
  const lines = rows
    .filter(([, value]) => value !== "")
    .map(([label, value]) => `${label}: ${value}`);
  const header = lines.join("\n");
  const body =
    values.message === "" ? header : `${header}\n\n${values.message}`;
  return { subject, body };
}
