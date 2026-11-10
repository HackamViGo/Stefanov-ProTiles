/**
 * @file contacts page content shape from Data and Logic.
 */

import type { ContactsPageViewModel } from "../../contracts/contacts/contactsPage";
import { assertNonEmptyString } from "../site/assertContentStrings";

function assertRecord(
  value: unknown,
  label: string,
): asserts value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    throw new Error(`${label} must be a JSON object`);
  }
}

function parseServiceCategory(
  raw: unknown,
  path: string,
): ContactsPageViewModel["serviceCategories"][number] {
  assertRecord(raw, path);
  const record = raw;
  assertNonEmptyString(record["value"], `${path}.value`);
  assertNonEmptyString(record["label"], `${path}.label`);
  return { value: record["value"], label: record["label"] };
}

function parseFormCopy(raw: unknown): ContactsPageViewModel["form"] {
  assertRecord(raw, "contacts.json form");
  const record = raw;
  const keys = [
    "nameLabel",
    "phoneLabel",
    "emailLabel",
    "serviceLabel",
    "locationLabel",
    "messageLabel",
    "consentLabel",
    "submitLabel",
    "submittingLabel",
    "servicePlaceholder",
    "successMessage",
    "notConfiguredMessage",
    "requiredError",
    "consentError",
  ] as const;
  const form = {} as ContactsPageViewModel["form"];
  for (const key of keys) {
    const value = record[key];
    assertNonEmptyString(value, `contacts.json form.${key}`);
    form[key] = value;
  }
  return form;
}

/**
 * Parses content/contacts.json.
 *
 * @param raw - Parsed contacts.json root object.
 * @returns Contact details, service categories, and form field copy.
 * @throws {Error} When required fields or arrays are invalid.
 */
export function parseContactsJson(raw: unknown): {
  details: { title: string; phoneLabel: string; emailLabel: string };
  serviceCategories: ContactsPageViewModel["serviceCategories"];
  form: ContactsPageViewModel["form"];
} {
  assertRecord(raw, "contacts.json");
  const root = raw;
  assertRecord(root["details"], "contacts.json details");
  const detailsRaw = root["details"];
  assertNonEmptyString(detailsRaw["title"], "contacts.json details.title");
  assertNonEmptyString(
    detailsRaw["phoneLabel"],
    "contacts.json details.phoneLabel",
  );
  assertNonEmptyString(
    detailsRaw["emailLabel"],
    "contacts.json details.emailLabel",
  );

  const categoriesRaw = root["serviceCategories"];
  if (!Array.isArray(categoriesRaw)) {
    throw new Error("contacts.json serviceCategories must be an array");
  }
  const serviceCategories = categoriesRaw.map((entry, index) =>
    parseServiceCategory(
      entry,
      `contacts.json serviceCategories[${String(index)}]`,
    ),
  );

  return {
    details: {
      title: detailsRaw["title"],
      phoneLabel: detailsRaw["phoneLabel"],
      emailLabel: detailsRaw["emailLabel"],
    },
    serviceCategories,
    form: parseFormCopy(root["form"]),
  };
}
