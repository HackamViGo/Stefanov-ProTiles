/** @file interior tile format: exclusive candidate and check-square deselect (SPEC C4.5-6, C4.5-7). */

import { expect, test, type Page } from "@playwright/test";

import { clearCalculatorStorage } from "./helpers/calculatorFlow";

const T03 = /Гранитогрес до 60×60 см/;
const T04 = /Гранитогрес 60×120 см/;

async function openFormatStepWithT03Filled(page: Page): Promise<void> {
  await page.goto("/kalkulator/vatreshni");
  await page.getByRole("radio", { name: /Кухня/ }).click();
  await page.getByRole("button", { name: "Продължете" }).click();
  await page.getByRole("radio", { name: T03 }).click();
  await page.locator(".calculator-option--selected input").fill("12");
  await page.locator(".calculator-step__question").first().click();
  await expect(page.locator(".calculator-option--selected input")).toHaveValue(
    "12",
  );
}

test.describe("calculator interior tile format — candidate", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.5-6
  test("a candidate left empty keeps the filled card", async ({ page }) => {
    await openFormatStepWithT03Filled(page);
    await page.getByRole("radio", { name: T04 }).click();
    await expect(page.locator(".calculator-option--selected")).toHaveCount(2);
    await page.locator(".calculator-step__question").first().click();
    await expect(page.locator(".calculator-option--selected")).toHaveCount(1);
    await expect(
      page.locator(".calculator-option--selected input"),
    ).toHaveValue("12");
  });

  // spec: C4.5-6
  test("a committed candidate value replaces the filled card", async ({
    page,
  }) => {
    await openFormatStepWithT03Filled(page);
    await page.getByRole("radio", { name: T04 }).click();
    const candidateInput = page.locator(".calculator-option--selected input");
    await candidateInput.last().fill("8");
    await candidateInput.last().press("Enter");
    await expect(page.locator(".calculator-option--selected")).toHaveCount(1);
    await expect(
      page.locator(".calculator-option--selected input"),
    ).toHaveValue("8");
    await expect(
      page.locator(".calculator-option--selected", { hasText: /60×120/ }),
    ).toHaveCount(1);
  });
});

test.describe("calculator interior tile format — candidate blur", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.5-6
  test("a candidate commits when focus leaves; an invalid value is dropped", async ({
    page,
  }) => {
    await openFormatStepWithT03Filled(page);
    await page.getByRole("radio", { name: T04 }).click();
    await page
      .locator(".calculator-option--selected input")
      .last()
      .fill("5000");
    await page.locator(".calculator-step__question").first().click();
    await expect(page.locator(".calculator-option--selected")).toHaveCount(1);
    await expect(
      page.locator(".calculator-option--selected input"),
    ).toHaveValue("12");
    await page.getByRole("radio", { name: T04 }).click();
    await page.locator(".calculator-option--selected input").last().fill("8");
    await page.locator(".calculator-step__question").first().click();
    await expect(
      page.locator(".calculator-option--selected", { hasText: /60×120/ }),
    ).toHaveCount(1);
    await expect(page.locator(".calculator-option--selected")).toHaveCount(1);
  });
});

test.describe("calculator interior tile format — check square", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.5-7
  test("the check square deselects a filled card and removes its field", async ({
    page,
  }) => {
    await openFormatStepWithT03Filled(page);
    await page
      .locator(".calculator-option--selected .calculator-option__check")
      .click();
    await expect(page.locator(".calculator-option--selected")).toHaveCount(0);
    await expect(page.locator(".calculator-option input")).toHaveCount(0);
  });
});

test.describe("calculator interior substrate — prefill follows the area", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.5-8
  test("P02 shows the area and follows a later area change", async ({
    page,
  }) => {
    await openFormatStepWithT03Filled(page);
    await page.getByRole("radio", { name: "Право полагане" }).click();
    await page.getByRole("button", { name: "Продължете" }).click();
    await page.getByRole("button", { name: /Грундиране, еднократно/ }).click();
    await expect(
      page.locator(".calculator-option--selected input"),
    ).toHaveValue("12");

    await page.getByRole("button", { name: "Продължете" }).click();
    await page.getByRole("button", { name: "Назад" }).click();
    await page.getByRole("button", { name: "Назад" }).click();
    await page.locator(".calculator-option--selected input").fill("15");
    await page.locator(".calculator-step__question").first().click();
    await page.getByRole("button", { name: "Продължете" }).click();
    await expect(
      page.getByRole("button", { name: /Грундиране, еднократно/ }),
    ).toBeVisible();
    await expect(
      page.locator(".calculator-option--selected input"),
    ).toHaveValue("15");
  });
});
