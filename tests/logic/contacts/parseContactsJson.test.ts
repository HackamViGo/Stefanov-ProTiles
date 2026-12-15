/**
 * @file contacts.json parser (K5-1..K5-4).
 */

import { describe, expect, it } from "vitest";
import { parseContactsJson } from "@/logic/contacts/parseContactsJson";
import { readContentJson } from "@/logic/shared/readContentJson";
import { submitUnavailableBgFixture } from "../../helpers/contactsFixtures";

function loadContactsJson(): unknown {
  return readContentJson("content/contacts/contacts.json");
}

describe("parseContactsJson", () => {
  // spec: K5-2
  it("parses the handoff copy block from contacts.json", () => {
    const parsed = parseContactsJson(loadContactsJson());
    expect(parsed.handoffCopy.badgeBg).toBe("Калкулацията е прикачена");
    expect(parsed.handoffCopy.steps.length).toBeGreaterThan(0);
  });

  // spec: K4-1
  it("parses the handoffAsk dialog copy", () => {
    const parsed = parseContactsJson(loadContactsJson());
    expect(parsed.handoffAsk.showLabelBg).toBe("Покажете я");
    expect(parsed.handoffAsk.skipLabelBg).toBe("Без нея");
  });

  // spec: K5-3
  it("keeps approved handoff hero lead and total label from contacts.json", () => {
    const parsed = parseContactsJson(loadContactsJson());
    expect(parsed.handoffCopy.hero.lead).toBe(
      "Ще ви потърсим възможно най-скоро, за да уточним удобен ден и час за безплатен оглед.",
    );
    expect(parsed.handoffCopy.totalLabelBg).toBe("Ориентировъчна цена");
  });

  // spec: K5-4
  it("reads the call ContactButton label from on-disk details", () => {
    const parsed = parseContactsJson(loadContactsJson());
    expect(parsed.details).toEqual({ callButtonLabel: "Обадете се" });
  });

  // spec: K5-1
  it("loads on-disk contacts.json via readContentJson with form copy", () => {
    const raw = readContentJson("content/contacts/contacts.json");
    const parsed = parseContactsJson(raw);
    expect(parsed.form.submitUnavailableBg).toBe(submitUnavailableBgFixture);
    expect(parsed.details.callButtonLabel).toBe("Обадете се");
    expect(parsed.form.nameLabel).toBe("Име");
  });
});
