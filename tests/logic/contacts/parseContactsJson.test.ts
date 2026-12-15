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
    expect(parsed.handoffAsk.noteBg).toBe(
      "За Ваше удобство запазваме последната Ви калкулация за срок от 30 дни. Тя се съхранява единствено във Вашия браузър, а не на наши сървъри. Информацията достига до нас само ако изпратите запитване по имейл или ни се обадите по телефона.",
    );
  });

  // spec: K4-1
  it("throws when the handoffAsk note is missing", () => {
    const raw = structuredClone(loadContactsJson()) as {
      handoffAsk: Record<string, unknown>;
    };
    delete raw.handoffAsk["noteBg"];
    expect(() => parseContactsJson(raw)).toThrow(/handoffAsk\.noteBg/);
  });

  // spec: K3-1
  it("parses the mailDialog copy and throws when a field is missing", () => {
    const parsed = parseContactsJson(loadContactsJson());
    expect(parsed.mailDialog.confirmLabelBg).toBe("Отворете пощата");
    expect(parsed.mailDialog.strongNoteBg).toBe(
      "Сайтът не съхранява имейл адреси и не възнамерява да го прави.",
    );
    const raw = structuredClone(loadContactsJson()) as {
      mailDialog: Record<string, unknown>;
    };
    delete raw.mailDialog["subjectBg"];
    expect(() => parseContactsJson(raw)).toThrow(/mailDialog\.subjectBg/);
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
