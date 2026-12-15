/** @file shared Playwright helpers for calculator e2e specs. */

import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Clears calculator localStorage keys on `/`.
 *
 * @param page - Playwright page handle.
 */
export async function clearCalculatorStorage(page: Page): Promise<void> {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
  });
}

/**
 * Opens the calculator hub and waits for the title.
 *
 * @param page - Playwright page handle.
 */
export async function openHub(page: Page): Promise<void> {
  await page.goto("/calculator");
  await expect(
    page.getByRole("heading", { level: 1, name: "Калкулатор за труд" }),
  ).toBeVisible();
}

/**
 * Opens the bathroom branch from the hub.
 *
 * @param page - Playwright page handle.
 */
export async function openBathroom(page: Page): Promise<void> {
  await openHub(page);
  await page.getByRole("button", { name: /^Баня/ }).click();
  await expect(page).toHaveURL(/\/calculator\/bathroom$/);
  await expect(
    page.locator(".calculator-step__question").first(),
  ).toBeVisible();
}

/**
 * Picks one developed-area band on step 1.
 *
 * @param page - Playwright page handle.
 * @param description - Band label fragment, such as `до 15 м²`.
 */
export async function pickDevelopedBand(
  page: Page,
  description: string,
): Promise<void> {
  await page.getByRole("radio", { name: new RegExp(description) }).click();
}

/**
 * Clicks the manual-step continue button.
 *
 * @param page - Playwright page handle.
 */
export async function continueManualStep(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Продължете" }).click();
}

/**
 * Picks the included standard tile format on the tiles step.
 *
 * @param page - Playwright page handle.
 */
async function pickStandardBathroomTileFormat(page: Page): Promise<void> {
  await page.getByRole("radio", { name: /Стандартен формат/ }).click();
}

/**
 * Leaves demolition for details via the tiles step with the package format.
 *
 * @param page - Playwright page handle.
 */
export async function continueBathroomThroughTilesStep(
  page: Page,
): Promise<void> {
  await continueManualStep(page);
  await expect(page.locator(".calculator-step__question")).toContainText(
    "формат плочки",
  );
  await pickStandardBathroomTileFormat(page);
  await continueManualStep(page);
}

/**
 * Opens bathroom step 2 (demolition) with the wall-tiles card selected.
 *
 * @param page - Playwright page handle.
 * @param band - Developed-area band label fragment.
 */
export async function openBathroomDemolitionWithWallsSelected(
  page: Page,
  band = "до 15 м²",
): Promise<void> {
  await openBathroom(page);
  await pickDevelopedBand(page, band);
  await page
    .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
    .click();
}

/**
 * Locator for the wall-tiles quantity card on the demolition step.
 *
 * @param page - Playwright page handle.
 */
function bathroomWallsQuantityCard(page: Page): Locator {
  return page
    .locator(".calculator-option")
    .filter({ hasText: "стенни плочки" });
}

/**
 * Fills the wall-tiles quantity field on the open demolition step.
 *
 * @param page - Playwright page handle.
 * @param value - Raw quantity text.
 * @returns Locator for the wall-tiles quantity card.
 */
export async function fillBathroomWallsQuantity(
  page: Page,
  value: string,
): Promise<Locator> {
  const card = bathroomWallsQuantityCard(page);
  await card.locator("input").fill(value);
  return card;
}

/**
 * Completes the golden bathroom S1 path through the final screen.
 *
 * @param page - Playwright page handle.
 */
export async function finishBathroomGoldenS1(page: Page): Promise<void> {
  await openBathroom(page);
  await pickDevelopedBand(page, "до 15 м²");
  await expect(page.locator(".calculator-step__question")).toContainText(
    "къртене",
  );
  await continueBathroomThroughTilesStep(page);
  await expect(page.locator(".calculator-step__question")).toContainText(
    "Допълнителни",
  );
  await continueManualStep(page);
  await expect(
    page.getByRole("heading", { level: 2, name: "Вашата ориентировъчна цена" }),
  ).toBeVisible();
}
