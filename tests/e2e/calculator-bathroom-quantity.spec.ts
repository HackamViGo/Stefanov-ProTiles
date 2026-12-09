/** @file bathroom branch quantity card behaviour (SPEC C4.5). */

import { expect, test } from "@playwright/test";

import {
  clearCalculatorStorage,
  continueManualStep,
  fillBathroomWallsQuantity,
  openBathroom,
  openBathroomDemolitionWithWallsSelected,
  pickDevelopedBand,
} from "./helpers/calculatorFlow";

const DEBRIS_LINE = "Извозване и такси за депо";

test.describe("calculator bathroom quantity — debris prompt", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.1-10
  test("debris prompt Да adds the haulage line", async ({ page }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 25 м²");
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    const quantity = page.locator(".calculator-option--selected input");
    await quantity.fill("5");
    await continueManualStep(page);
    await page
      .locator(".calculator-prompt")
      .getByRole("button", { name: "Да", exact: true })
      .click();
    const summary = page.locator(".calculator-summary");
    await expect(summary.getByText(DEBRIS_LINE)).toBeVisible();
    await expect(summary.getByText("след оглед").first()).toBeVisible();
  });
});

test.describe("calculator bathroom quantity — selection", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.5-6
  test("demolition step keeps two quantity cards selected when the first has a value", async ({
    page,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    await expect(
      page.locator(".calculator-option--selected input"),
    ).toBeFocused();
    await page.locator(".calculator-option--selected input").fill("2");
    await page
      .getByRole("button", { name: /Демонтаж на стари подови плочки/ })
      .click();
    await expect
      .poll(async () => page.locator(".calculator-option--selected").count(), {
        timeout: 2000,
      })
      .toBe(2);
  });
});

test.describe("calculator bathroom quantity — draft commit (C4.2-3)", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.2-3
  test("typing a quantity does not change the live total until the field closes", async ({
    page,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    const total = page.locator(".calculator-summary__total-value");
    await expect(total).toBeVisible();
    const before = await total.textContent();
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    const input = page.locator(".calculator-option--selected input");
    await input.pressSequentially("2", { delay: 30 });
    await expect.poll(() => input.inputValue()).toBe("2");
    await expect(total).toHaveText(before ?? "");
    await page
      .getByRole("button", { name: /Демонтаж на стари подови плочки/ })
      .click();
    await expect
      .poll(async () => total.textContent(), { timeout: 2000 })
      .not.toBe(before);
  });
});

test.describe("calculator bathroom quantity — focus and blur", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.5-5
  test("typed quantity keeps the card selected after another card click", async ({
    page,
  }) => {
    await openBathroomDemolitionWithWallsSelected(page);
    const wallsCard = await fillBathroomWallsQuantity(page, "3");
    await page
      .getByRole("button", { name: /Демонтаж на стари подови плочки/ })
      .click();
    await expect
      .poll(async () => page.locator(".calculator-option--selected").count(), {
        timeout: 2000,
      })
      .toBe(2);
    await expect(wallsCard).toHaveClass(/calculator-option--selected/);
    await expect(wallsCard.locator("input")).toHaveValue("3");
  });

  // spec: C4.5-5
  test("empty quantity blur deselects the quantity card", async ({ page }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    const card = page.locator(".calculator-option--selected");
    const input = card.locator("input");
    await input.fill("1");
    await input.fill("");
    await page.locator(".calculator-step__question").click();
    await expect(page.locator(".calculator-option--selected")).toHaveCount(0);
  });
});

test.describe("calculator bathroom quantity — blur commit guards (C4.2-3)", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.2-3
  test("back from a quantity step is not undone by a delayed blur commit", async ({
    page,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    await page.locator(".calculator-option--selected input").fill("5");
    await page.getByRole("button", { name: "Назад" }).click();
    await expect(page.getByRole("radio", { name: /до 15 м²/ })).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(page.getByRole("radio", { name: /до 15 м²/ })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Демонтаж на стари стенни плочки/ }),
    ).toHaveCount(0);
  });

  // spec: C4.2-3
  test("Enter keeps the quantity and stays on the demolition step", async ({
    page,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    const demolitionQuestion = page.locator(".calculator-step__question");
    const total = page.locator(".calculator-summary__total-value");
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    const input = page.locator(".calculator-option--selected input");
    await input.fill("5");
    await input.press("Enter");
    const afterEnter = await total.textContent();
    await input.blur();
    await page.waitForTimeout(400);
    await expect(demolitionQuestion).toBeVisible();
    await expect(page.locator(".calculator-option--selected")).toHaveCount(1);
    await expect(input).toHaveValue("5");
    await expect(total).toHaveText(afterEnter ?? "");
  });
});

test.describe("calculator bathroom quantity — filled card selection (C4.5-5)", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.5-5
  test("clicking a filled quantity card keeps it selected with its value", async ({
    page,
  }) => {
    await openBathroomDemolitionWithWallsSelected(page);
    const wallsCard = await fillBathroomWallsQuantity(page, "3");
    await wallsCard.getByRole("button").click();
    await page.waitForTimeout(350);
    await expect(wallsCard).toHaveClass(/calculator-option--selected/);
    await expect(wallsCard.locator("input")).toHaveValue("3");
    await wallsCard.locator(".calculator-option__title").click();
    await page.waitForTimeout(350);
    await expect(wallsCard).toHaveClass(/calculator-option--selected/);
    await expect(wallsCard.locator("input")).toHaveValue("3");
  });
});
