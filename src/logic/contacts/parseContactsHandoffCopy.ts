/**
 * @file parses calculator hand-off copy from contacts.json.
 */

import type { ContactsHandoffCopy } from "../../contracts/contacts/contactsHandoff";
import type { PageHeroViewModel } from "../../contracts/site/pageHero";
import { assertIsJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { assertNonEmptyString } from "../site/assertContentStrings";

function parseHero(raw: unknown, path: string): PageHeroViewModel {
  assertIsJsonRecord(raw, path);
  const record = raw;
  assertNonEmptyString(record["eyebrow"], `${path}.eyebrow`);
  assertNonEmptyString(record["title"], `${path}.title`);
  assertNonEmptyString(record["lead"], `${path}.lead`);
  return {
    eyebrow: record["eyebrow"],
    title: record["title"],
    lead: record["lead"],
  };
}

function parseStep(
  raw: unknown,
  path: string,
): ContactsHandoffCopy["steps"][number] {
  assertIsJsonRecord(raw, path);
  const record = raw;
  assertNonEmptyString(record["id"], `${path}.id`);
  assertNonEmptyString(record["labelBg"], `${path}.labelBg`);
  return { id: record["id"], labelBg: record["labelBg"] };
}

/**
 * Parses the `handoff` block on `content/contacts/contacts.json`.
 *
 * @param raw - Root `handoff` object.
 * @returns Hand-off copy for loaders and templates.
 * @throws {Error} When required fields are missing or invalid.
 */
export function parseContactsHandoffCopy(raw: unknown): ContactsHandoffCopy {
  assertIsJsonRecord(raw, "contacts.json handoff");
  const root = raw;
  const stepsRaw = root["steps"];
  if (!Array.isArray(stepsRaw) || stepsRaw.length === 0) {
    throw new Error("contacts.json handoff.steps must be a non-empty array");
  }
  assertNonEmptyString(root["badgeBg"], "contacts.json handoff.badgeBg");
  assertNonEmptyString(
    root["totalLabelBg"],
    "contacts.json handoff.totalLabelBg",
  );
  assertNonEmptyString(
    root["detailsToggleBg"],
    "contacts.json handoff.detailsToggleBg",
  );
  assertNonEmptyString(
    root["changeLabelBg"],
    "contacts.json handoff.changeLabelBg",
  );
  assertNonEmptyString(
    root["serviceHintBg"],
    "contacts.json handoff.serviceHintBg",
  );
  assertNonEmptyString(
    root["quickEstimateLabelBg"],
    "contacts.json handoff.quickEstimateLabelBg",
  );
  return {
    hero: parseHero(root["hero"], "contacts.json handoff.hero"),
    badgeBg: root["badgeBg"],
    totalLabelBg: root["totalLabelBg"],
    detailsToggleBg: root["detailsToggleBg"],
    changeLabelBg: root["changeLabelBg"],
    serviceHintBg: root["serviceHintBg"],
    quickEstimateLabelBg: root["quickEstimateLabelBg"],
    steps: stepsRaw.map((entry, index) =>
      parseStep(entry, `contacts.json handoff.steps[${String(index)}]`),
    ),
  };
}
