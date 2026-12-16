/**
 * @file parses the mail permission dialog copy from contacts.json (K3-1, K5-1).
 */

import type { ContactsMailDialogCopy } from "../../contracts/contacts/contactsMailDialogCopy";
import { assertIsJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";

const KEYS = [
  "titleBg",
  "bodyBg",
  "confirmLabelBg",
  "cancelLabelBg",
  "strongNoteBg",
  "subjectBg",
] as const;

/**
 * Parses the `mailDialog` block on `content/contacts/contacts.json`.
 *
 * @param raw - Root `mailDialog` object.
 * @returns Dialog copy for the contacts form.
 * @throws {Error} When a field is missing or empty.
 */
export function parseContactsMailDialogCopy(
  raw: unknown,
): ContactsMailDialogCopy {
  assertIsJsonRecord(raw, "contacts.json mailDialog");
  const copy = {} as ContactsMailDialogCopy;
  for (const key of KEYS) {
    const value = raw[key];
    assertNonEmptyString(value, `contacts.json mailDialog.${key}`);
    copy[key] = value;
  }
  return copy;
}
