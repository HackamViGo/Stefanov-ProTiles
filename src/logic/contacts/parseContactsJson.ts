/**
 * @file contacts page content shape from Data (K5-1).
 */

import type {
  ContactsChannelsViewModel,
  ContactsPageViewModel,
} from "../../contracts/contacts/contactsPage";
import type { ContactsHandoffCopy } from "../../contracts/contacts/contactsHandoffCopy";
import { assertNonEmptyString } from "../site/assertContentStrings";
import { assertIsJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { parseContactsHandoffCopy } from "./parseContactsHandoffCopy";

function parseServiceCategory(
  raw: unknown,
  path: string,
): ContactsPageViewModel["serviceCategories"][number] {
  assertIsJsonRecord(raw, path);
  const record = raw;
  assertNonEmptyString(record["value"], `${path}.value`);
  assertNonEmptyString(record["label"], `${path}.label`);
  return { value: record["value"], label: record["label"] };
}

function parseFormCopy(raw: unknown): ContactsPageViewModel["form"] {
  assertIsJsonRecord(raw, "contacts.json form");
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
    "servicePlaceholder",
    "submitUnavailableBg",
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

type ContactsDetailsCopy = Pick<
  ContactsChannelsViewModel,
  "title" | "phoneLabel" | "emailLabel" | "callButtonLabel" | "mailButtonLabel"
>;

function parseDetails(raw: unknown): ContactsDetailsCopy {
  assertIsJsonRecord(raw, "contacts.json details");
  const record = raw;
  assertNonEmptyString(record["title"], "contacts.json details.title");
  assertNonEmptyString(
    record["phoneLabel"],
    "contacts.json details.phoneLabel",
  );
  assertNonEmptyString(
    record["emailLabel"],
    "contacts.json details.emailLabel",
  );
  assertNonEmptyString(
    record["callButtonLabel"],
    "contacts.json details.callButtonLabel",
  );
  assertNonEmptyString(
    record["mailButtonLabel"],
    "contacts.json details.mailButtonLabel",
  );
  return {
    title: record["title"],
    phoneLabel: record["phoneLabel"],
    emailLabel: record["emailLabel"],
    callButtonLabel: record["callButtonLabel"],
    mailButtonLabel: record["mailButtonLabel"],
  };
}

/**
 * Parses content/contacts/contacts.json.
 *
 * @param raw - Parsed contacts.json root object.
 * @returns Contact details, service categories, form copy, and hand-off copy.
 * @throws {Error} When required fields or arrays are invalid.
 */
export function parseContactsJson(raw: unknown): {
  details: ReturnType<typeof parseDetails>;
  serviceCategories: ContactsPageViewModel["serviceCategories"];
  form: ContactsPageViewModel["form"];
  handoffCopy: ContactsHandoffCopy;
} {
  assertIsJsonRecord(raw, "contacts.json");
  const root = raw;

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
    details: parseDetails(root["details"]),
    serviceCategories,
    form: parseFormCopy(root["form"]),
    handoffCopy: parseContactsHandoffCopy(root["handoff"]),
  };
}
