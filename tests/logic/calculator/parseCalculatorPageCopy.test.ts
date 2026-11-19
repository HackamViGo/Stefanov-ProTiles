/**
 * @file parseCalculatorPageCopy validation errors.
 */

import { describe, expect, it } from "vitest";
import { readContentJson } from "../../../src/logic/shared/readContentJson";
import { parseCalculatorPageCopy } from "../../../src/logic/calculator/parseCalculatorPageCopy";

describe("parseCalculatorPageCopy", () => {
  it("parses committed calculator-page.json", () => {
    const raw = readContentJson("content/calculator/calculator-page.json");
    expect(parseCalculatorPageCopy(raw).categories.length).toBeGreaterThan(0);
  });

  it("rejects non-object root", () => {
    expect(() => parseCalculatorPageCopy(null)).toThrow(/must be an object/);
  });

  it("rejects invalid finalLayout", () => {
    const raw = readContentJson(
      "content/calculator/calculator-page.json",
    ) as Record<string, unknown>;
    expect(() => parseCalculatorPageCopy({ ...raw, finalLayout: "x" })).toThrow(
      /finalLayout must be an object/,
    );
  });

  it("rejects invalid category rows", () => {
    const raw = readContentJson(
      "content/calculator/calculator-page.json",
    ) as Record<string, unknown>;
    expect(() =>
      parseCalculatorPageCopy({
        ...raw,
        categories: [{ id: "not-a-branch", titleBg: "T", descriptionBg: "D" }],
      }),
    ).toThrow(/\.id is invalid/);
    expect(() =>
      parseCalculatorPageCopy({
        ...raw,
        categories: [{ id: "bathroom", titleBg: "  ", descriptionBg: "D" }],
      }),
    ).toThrow(/titleBg required/);
    expect(() =>
      parseCalculatorPageCopy({
        ...raw,
        categories: [{ id: "bathroom", titleBg: "T", descriptionBg: "" }],
      }),
    ).toThrow(/descriptionBg required/);
  });
});
