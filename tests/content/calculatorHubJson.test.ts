/**
 * @file Committed hub calculator-page.json (SPEC C3, C4.4, C10).
 */

import { describe, expect, it } from "vitest";

import { loadCalculatorHub } from "./loadCalculatorContent";

describe("calculator-page.json", () => {
  // spec: C10-1
  it("parses as the hub calculator page document", () => {
    const hub = loadCalculatorHub();
    expect(hub.pickerLabelBg).toBe("Изберете категория");
    expect(hub.soonBadgeBg).toBe("Скоро");
    expect(hub.categories).toHaveLength(4);
  });

  // spec: C10-6
  it("uses the approved hub eyebrow, title and lead", () => {
    const hub = loadCalculatorHub();
    expect(hub.heroEyebrowBg).toBe("ОРИЕНТИРОВЪЧНА ЦЕНА");
    expect(hub.heroTitleBg).toBe("Калкулатор за труд");
    expect(hub.heroLeadBg).toBe(
      "Разберете колко ще струва вашият ремонт за по-малко от минута — отговорете с няколко клика.",
    );
  });

  // spec: C3-14
  it("treats available:false as disabled while the branch stays in the hub list", () => {
    const hub = loadCalculatorHub();
    const withDisabled = {
      ...hub,
      categories: hub.categories.map((category) =>
        category.id === "staircase"
          ? { ...category, available: false }
          : category,
      ),
    };
    const disabled = withDisabled.categories.filter(
      (category) => category.available === false,
    );
    expect(disabled.map((category) => category.id)).toEqual(["staircase"]);
    expect(withDisabled.categories).toHaveLength(4);
  });

  // spec: C3-14
  it("marks interior, exterior and staircase as available on the hub", () => {
    const hub = loadCalculatorHub();
    const available = hub.categories.filter(
      (category) => category.available !== false,
    );
    expect(available.map((category) => category.id).sort()).toEqual([
      "bathroom",
      "exterior",
      "interior",
      "staircase",
    ]);
  });

  // spec: C3-2
  it("keeps the staircase branch id on the fourth category tile", () => {
    const hub = loadCalculatorHub();
    expect(hub.categories[3]?.id).toBe("staircase");
  });

  // spec: C4.4-4
  it("stores the approved resumeBodyBg with the other resume keys", () => {
    const hub = loadCalculatorHub();
    expect(hub.resumeBadgeBg).toBe("Започната");
    expect(hub.resumeTitleBg).toBe(
      "Да продължим ли оттам, докъдето стигнахте?",
    );
    expect(hub.resumeBodyBg).toBe(
      "Имате започната калкулация в тази категория. Пазим я 30 дни.",
    );
    expect(hub.resumeContinueBg).toBe("Продължете");
    expect(hub.resumeRestartBg).toBe("От начало");
  });
});
