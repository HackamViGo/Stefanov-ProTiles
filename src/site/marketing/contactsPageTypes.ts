/**
 * @file UI-LOGIC-DATA.md — contacts page content shape from Data and Logic.
 */

type ContactsFormCopy = {
  nameLabel: string;
  phoneLabel: string;
  emailLabel: string;
  serviceLabel: string;
  locationLabel: string;
  messageLabel: string;
  consentLabel: string;
  submitLabel: string;
  successMessage: string;
  notConfiguredMessage: string;
  requiredError: string;
  consentError: string;
};

type ContactsJson = {
  details: { title: string; phoneLabel: string; emailLabel: string };
  serviceCategories: { value: string; label: string }[];
  form: ContactsFormCopy;
};

/**
 * Parses content/contacts.json.
 */
export function parseContactsJson(raw: unknown): ContactsJson {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("contacts.json must be a JSON object");
  }
  return raw as ContactsJson;
}
