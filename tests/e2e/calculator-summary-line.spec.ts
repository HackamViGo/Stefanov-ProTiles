/** @file SummaryBoard quantity line format on the bathroom branch (SPEC C8-2). */

import { expect, test } from "@playwright/test";

import {
  clearCalculatorStorage,
  openBathroom,
  pickDevelopedBand,
} from "./helpers/calculatorFlow";

test.describe("calculator summary line format", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C8-2
  test("quantity note shows qty times unit price without equals amount", async ({
    page,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    const input = page.locator(".calculator-option--selected input");
    await input.fill("1");
    await page.locator(".calculator-step__question").click();
    const note = page.locator(".calculator-summary__line-note").first();
    await expect.poll(() => note.textContent()).toBe("1 м² × 12 €");
  });
});
