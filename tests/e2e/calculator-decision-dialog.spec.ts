/** @file DecisionDialog modal behaviour (SPEC C4.1-14, C4.1-10). */

import { expect, test, type Page } from "@playwright/test";

import {
  clearCalculatorStorage,
  continueManualStep,
  openBathroom,
  pickDevelopedBand,
} from "./helpers/calculatorFlow";

const DEBRIS_LINE = "Извозване и такси за депо";

async function openDebrisPrompt(page: Page) {
  await openBathroom(page);
  await pickDevelopedBand(page, "до 25 м²");
  await expect(page.locator(".calculator-step__question")).toContainText(
    "къртене",
  );
  await page
    .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
    .click();
  await page.locator(".calculator-option--selected input").fill("4");
  await continueManualStep(page);
  const dialog = page.locator(".calculator-prompt");
  await expect(dialog).toBeVisible();
  await expect
    .poll(async () => dialog.evaluate((element) => element.matches(":modal")))
    .toBe(true);
  return dialog;
}

test.describe("calculator DecisionDialog modal", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.1-14
  test("debris prompt uses showModal focus trap backdrop and Esc closes on the same step", async ({
    page,
  }) => {
    const dialog = await openDebrisPrompt(page);
    await expect(dialog).toHaveJSProperty("open", true);
    const isModal = await dialog.evaluate((element) =>
      element.matches(":modal"),
    );
    expect(isModal).toBe(true);
    await expect(
      dialog.getByRole("button", { name: "Да", exact: true }),
    ).toBeFocused();
    const hasBackdrop = await dialog.evaluate((element) => {
      const backdrop = getComputedStyle(element, "::backdrop").display;
      return backdrop !== "none";
    });
    expect(hasBackdrop).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator(".calculator-prompt")).toBeHidden();
    await expect(page.locator(".calculator-step__question")).toContainText(
      "къртене",
    );
    await expect(
      page.locator(".calculator-summary").getByText(DEBRIS_LINE),
    ).toHaveCount(0);
  });

  // spec: C4.1-10
  test("debris prompt Не skips the haulage line", async ({ page }) => {
    const dialog = await openDebrisPrompt(page);
    await dialog.getByRole("button", { name: "Не", exact: true }).click();
    await expect(page.locator(".calculator-prompt")).toBeHidden();
    await expect(
      page.locator(".calculator-summary").getByText(DEBRIS_LINE),
    ).toHaveCount(0);
  });

  // spec: C4.1-10
  test("debris prompt Да adds the haulage line", async ({ page }) => {
    const dialog = await openDebrisPrompt(page);
    await dialog.getByRole("button", { name: "Да", exact: true }).click();
    await expect(
      page.locator(".calculator-summary").getByText(DEBRIS_LINE),
    ).toBeVisible();
  });
});
