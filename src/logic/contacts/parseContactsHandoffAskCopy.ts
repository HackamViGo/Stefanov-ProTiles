/**
 * @file parses the hand-off dialog copy from contacts.json (K4-1, K5-1).
 */

import type { ContactsHandoffAskCopy } from "../../contracts/contacts/contactsHandoffAskCopy";
import { assertIsJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";

/**
 * Parses the `handoffAsk` block on `content/contacts/contacts.json`.
 *
 * @param raw - Root `handoffAsk` object.
 * @returns Dialog copy for the contacts template.
 * @throws {Error} When a field is missing or empty.
 */
export function parseContactsHandoffAskCopy(
  raw: unknown,
): ContactsHandoffAskCopy {
  assertIsJsonRecord(raw, "contacts.json handoffAsk");
  const root = raw;
  assertNonEmptyString(root["titleBg"], "contacts.json handoffAsk.titleBg");
  assertNonEmptyString(root["bodyBg"], "contacts.json handoffAsk.bodyBg");
  assertNonEmptyString(
    root["showLabelBg"],
    "contacts.json handoffAsk.showLabelBg",
  );
  assertNonEmptyString(
    root["skipLabelBg"],
    "contacts.json handoffAsk.skipLabelBg",
  );
  assertNonEmptyString(root["noteBg"], "contacts.json handoffAsk.noteBg");
  return {
    titleBg: root["titleBg"],
    bodyBg: root["bodyBg"],
    showLabelBg: root["showLabelBg"],
    skipLabelBg: root["skipLabelBg"],
    noteBg: root["noteBg"],
  };
}
