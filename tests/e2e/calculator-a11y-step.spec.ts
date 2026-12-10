/** @file step-change focus and progress announcement (SPEC C4.1-13). */

import { expect, test } from "@playwright/test";

import {
  clearCalculatorStorage,
  openBathroom,
  pickDevelopedBand,
} from "./helpers/calculatorFlow";

test.describe("calculator step accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.1-13
  test("step change focuses StepTitle and live region announces progress without scrolling", async ({
    page,
  }) => {
    await openBathroom(page);
    // The site sets `scroll-behavior: smooth`; an instant scroll makes
    // scrollY final before it is read. 200 px stays within both steps' height.
    await page.evaluate(() => {
      window.scrollTo({ top: 200, behavior: "instant" });
    });
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThan(0);
    await pickDevelopedBand(page, "до 15 м²");
    await expect(page.locator(".calculator-step__question")).toContainText(
      "къртене",
    );
    await expect(page.locator(".calculator-progress__label")).toHaveText(
      "2 / 4",
    );
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(scrollAfter).toBe(scrollBefore);
    const activeQuestion = await page.evaluate(() => {
      const active = document.activeElement;
      return active?.classList.contains("calculator-step__question") ?? false;
    });
    expect(activeQuestion).toBe(true);
    await expect(
      page.locator("span.sr-only[aria-live='polite']"),
    ).toContainText("Стъпка 2 от 4");
  });
});
