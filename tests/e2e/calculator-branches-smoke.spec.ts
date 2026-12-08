/** @file smoke flows for interior, exterior and staircase branches. */

import { expect, test, type Page } from "@playwright/test";

import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";

async function clearCalculatorStorage(page: Page): Promise<void> {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
  });
}

async function openHubBranch(
  page: Page,
  label: RegExp,
  slug: string,
): Promise<void> {
  await page.goto("/calculator");
  await page.getByRole("button", { name: label }).click();
  await expect(page).toHaveURL(new RegExp(`/calculator/${slug}$`));
}

async function continueSteps(page: Page, count: number): Promise<void> {
  const button = page.getByRole("button", { name: "Продължи" });
  for (let step = 0; step < count; step += 1) {
    await button.click();
  }
}

async function seedInteriorKitchenFormat(
  page: Page,
  area: string,
  pattern: RegExp,
): Promise<void> {
  await openHubBranch(page, /^Интериор/, "interior");
  await page.getByRole("radio", { name: /Кухня/ }).click();
  await continueSteps(page, 1);
  await page.getByRole("radio", { name: /Гранитогрес до 60×60 см/ }).click();
  await page.locator(".calculator-option--selected input").fill(area);
  await page.getByRole("radio", { name: pattern }).click();
}

async function seedStaircaseTileTreads(
  page: Page,
  shape: RegExp,
  treadCount = "10",
  treadWidthCm = "100",
): Promise<void> {
  await openHubBranch(page, /^Стълбище/, "staircase");
  await page
    .getByRole("radio", {
      name: /Монтаж на стъпало от плочки\/гранитогрес с чело/,
    })
    .click();
  await page.getByRole("button", { name: /Брой стъпала/ }).click();
  await page
    .locator(".calculator-option--selected input")
    .first()
    .fill(treadCount);
  await page.getByRole("button", { name: /Ширина на стъпало/ }).click();
  await page
    .locator(".calculator-option--selected input")
    .last()
    .fill(treadWidthCm);
  await page.getByRole("radio", { name: shape }).click();
}

async function seedExteriorTiles25(page: Page): Promise<void> {
  await openHubBranch(page, /^Екстериор/, "exterior");
  await page.getByRole("radio", { name: /Плочки/ }).click();
  await page.getByRole("radio", { name: /Открита тераса/ }).click();
  await continueSteps(page, 1);
  await page.getByRole("radio", { name: /Стандартни/ }).click();
  await page.getByRole("radio", { name: /^Площ$/ }).click();
  await page.locator(".calculator-option--selected input").fill("25");
  await continueSteps(page, 1);
}

test.describe("calculator branch redirects", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C10-9
  test("query category=interior redirects", async ({ page }) => {
    await page.goto("/calculator?category=interior");
    await expect(page).toHaveURL(/\/calculator\/interior/);
  });

  // spec: C10-9
  test("query category=exterior redirects", async ({ page }) => {
    await page.goto("/calculator?category=exterior");
    await expect(page).toHaveURL(/\/calculator\/exterior/);
  });

  // spec: C10-9
  test("query category=staircase redirects", async ({ page }) => {
    await page.goto("/calculator?category=staircase");
    await expect(page).toHaveURL(/\/calculator\/staircase/);
  });
});

test.describe("calculator interior smoke", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C11-5
  test("golden S1 reaches 700 € on the final screen", async ({ page }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await seedInteriorKitchenFormat(page, "20", /Право полагане/);
    await continueSteps(page, 3);
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      "700 €",
    );
    expect(consoleErrors).toEqual([]);
  });

  // spec: C8-7
  test("diagonal pattern reaches 840 €", async ({ page }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await seedInteriorKitchenFormat(page, "20", /Диагонал \+20%/);
    await continueSteps(page, 3);
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      "840 €",
    );
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("calculator exterior smoke", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C11-5
  test("tiles path shows no-counting total on the final screen", async ({
    page,
  }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await seedExteriorTiles25(page);
    await continueSteps(page, 1);
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      "Цената се уточнява при оглед",
    );
    expect(consoleErrors).toEqual([]);
  });

  // spec: C11-5
  test("stone path shows no-counting total on the final screen", async ({
    page,
  }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await openHubBranch(page, /^Екстериор/, "exterior");
    await page.getByRole("radio", { name: /Естествен камък/ }).click();
    await page.getByRole("radio", { name: /Подово полагане/ }).click();
    await continueSteps(page, 1);
    await page.getByRole("radio", { name: /До 20 м²/ }).click();
    await page.getByRole("radio", { name: /Тънък камък/ }).click();
    await continueSteps(page, 2);
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      "Цената се уточнява при оглед",
    );
    expect(consoleErrors).toEqual([]);
  });

  // spec: C5-5
  test("material path switch hides the previous path total", async ({
    page,
  }) => {
    await seedExteriorTiles25(page);
    const total = page.locator(".calculator-summary__total-value");
    await expect(total).toHaveText("Цената се уточнява при оглед");
    await page.getByRole("button", { name: "Назад" }).click();
    await page.getByRole("button", { name: "Назад" }).click();
    await page.getByRole("button", { name: "Назад" }).click();
    await page.getByRole("radio", { name: /Двоен под/ }).click();
    await page.getByRole("radio", { name: /^Площ$/ }).click();
    await page.locator(".calculator-option--selected input").fill("20");
    await page.getByRole("radio", { name: /Средна височина/ }).click();
    await expect(total).toHaveText("Цената се уточнява при оглед");
  });
});

test.describe("calculator staircase smoke", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C8-8
  test("curved shape surcharge reaches 384 €", async ({ page }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await seedStaircaseTileTreads(page, /Извита \(\+20 %\)/);
    await continueSteps(page, 3);
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      "384 €",
    );
    expect(consoleErrors).toEqual([]);
  });

  // spec: C11-5
  test("golden S1 reaches 320 €", async ({ page }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await seedStaircaseTileTreads(page, /Права \(\+0 %\)/);
    await continueSteps(page, 3);
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      "320 €",
    );
    expect(consoleErrors).toEqual([]);
  });
});
