// Test (loader) — Test: vitest imports @/logic loader; asserts view-model shape (repo pattern).
// SOURCE: tests/logic/site/loadNotFoundPage.test.ts — minimal loader contract test.
/**
 * Blueprint only: copy to tests/logic/SLUG/loadXPage.test.ts with real imports.
 */
import { describe, expect, it } from "vitest";
import { loadEXAMPLEPage } from "../logic/loader";

describe("loadEXAMPLEPage", () => {
  it("returns non-empty trust label from parsed Data", () => {
    const page = loadEXAMPLEPage();
    expect(page.trust.label.length).toBeGreaterThan(0);
    expect(page.hero.primaryHref).toMatch(/^\//);
  });
});
