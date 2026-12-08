/** @file calculator hub and bathroom branch flows in CI. */

import { expect, test, type Page } from "@playwright/test";

import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";

const CALC_HANDOFF_STORAGE_KEY = "calc:handoff";
const CALC_PROGRESS_BATHROOM_KEY = "calc:progress:bathroom";
const DEVELOPED_AREA_QUESTION = "Каква е разгърнатата площ на банята?";

const INSPECTION_TOTAL = "Цената се уточнява при оглед";
const GOLDEN_S1_TOTAL = "от 1250 €";
const DEBRIS_LINE = "Извозване и такси за депо";

async function clearCalculatorStorage(page: Page): Promise<void> {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
  });
}

async function readHandoffKey(page: Page): Promise<string | null> {
  return await page.evaluate(
    (key) => window.localStorage.getItem(key),
    CALC_HANDOFF_STORAGE_KEY,
  );
}

async function openHub(page: Page): Promise<void> {
  await page.goto("/calculator");
  await expect(
    page.getByRole("heading", { level: 1, name: "Калкулатор за труд" }),
  ).toBeVisible();
}

async function openBathroom(page: Page): Promise<void> {
  await openHub(page);
  await page.getByRole("button", { name: /^Баня/ }).click();
  await expect(page).toHaveURL(/\/calculator\/bathroom$/);
  await expect(
    page.locator(".calculator-step__question").first(),
  ).toBeVisible();
}

async function pickDevelopedBand(
  page: Page,
  description: string,
): Promise<void> {
  await page.getByRole("radio", { name: new RegExp(description) }).click();
}

async function continueManualStep(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Продължи" }).click();
}

async function finishBathroomGoldenS1(page: Page): Promise<void> {
  await openBathroom(page);
  await pickDevelopedBand(page, "до 15 м²");
  await expect(page.locator(".calculator-step__question")).toContainText(
    "къртене",
  );
  await continueManualStep(page);
  await expect(page.locator(".calculator-step__question")).toContainText(
    "Допълнителни",
  );
  await continueManualStep(page);
  await expect(
    page.getByRole("heading", { level: 2, name: "Вашата ориентировъчна цена" }),
  ).toBeVisible();
}

test.describe("calculator routes", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C10-9
  test("query category=bathroom redirects to the bathroom branch", async ({
    page,
  }) => {
    await page.goto("/calculator?category=bathroom");
    await expect(page).toHaveURL(/\/calculator\/bathroom/);
    await expect(
      page.locator(".calculator-step__question").first(),
    ).toBeVisible();
  });

  // spec: C3-5
  test("site nav Калкулатор link targets the hub", async ({ page }) => {
    await page.goto("/home");
    const calculatorLink = page
      .getByRole("navigation", { name: "Главна навигация" })
      .getByRole("link", { name: "Калкулатор" });
    await expect(calculatorLink).toHaveAttribute("href", "/calculator");
  });
});

test.describe("calculator bathroom navigation", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.2-5
  test("back on step one returns to the hub", async ({ page }) => {
    await openBathroom(page);
    await page.getByRole("button", { name: "Назад" }).click();
    await expect(page).toHaveURL(/\/calculator$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Калкулатор за труд" }),
    ).toBeVisible();
  });

  // spec: C4.4-3
  test("hub opens the bathroom branch without resume", async ({ page }) => {
    await openBathroom(page);
    await expect(page).toHaveURL(/\/calculator\/bathroom$/);
  });
});

test.describe("calculator bathroom flow", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C3-3
  test("final screen stays on the bathroom branch URL", async ({ page }) => {
    await finishBathroomGoldenS1(page);
    await expect(page).toHaveURL(/\/calculator\/bathroom$/);
  });

  // spec: C4.2-8
  test("full bathroom flow reaches the final total for golden S1", async ({
    page,
  }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    await expect(page.locator(".calculator-step__question")).toContainText(
      "къртене",
    );
    await continueManualStep(page);
    await continueManualStep(page);
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Вашата ориентировъчна цена",
      }),
    ).toBeVisible();
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      GOLDEN_S1_TOTAL,
    );
    expect(consoleErrors).toEqual([]);
  });

  // spec: C4.1-9
  test("Друго routes to the final inspection total", async ({ page }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "Друга площ");
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Вашата ориентировъчна цена",
      }),
    ).toBeVisible();
    await expect(page.locator(".calculator-summary__total-value")).toHaveText(
      INSPECTION_TOTAL,
    );
  });
});

test.describe("calculator bathroom quantities", () => {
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

test.describe("calculator bathroom draft persistence", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.2-2
  test("refresh mid-step drops only the in-progress draft", async ({
    page,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    await expect(page.locator(".calculator-step__question")).toContainText(
      "къртене",
    );
    await page
      .getByRole("button", { name: /Демонтаж на стари стенни плочки/ })
      .click();
    await page.reload();
    await expect(page.locator(".calculator-step__question")).toContainText(
      "къртене",
    );
    await expect(page.locator(".calculator-option--selected")).toHaveCount(0);
  });
});

async function seedBathroomProgressThroughDemolition(
  page: Page,
): Promise<void> {
  await openBathroom(page);
  await pickDevelopedBand(page, "до 15 м²");
  await expect(page.locator(".calculator-step__question")).toContainText(
    "къртене",
  );
  await continueManualStep(page);
}

async function assertDevelopedAreaStepOne(page: Page): Promise<void> {
  await expect(page.locator(".calculator-progress__label")).toHaveText("1 / 3");
  await expect(page.locator(".calculator-step__question")).toContainText(
    DEVELOPED_AREA_QUESTION,
  );
}

test.describe("calculator bathroom resume", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.4-2
  test("hub resume dialog continue restores the next step", async ({
    page,
  }) => {
    await seedBathroomProgressThroughDemolition(page);
    await openHub(page);
    await page.getByRole("button", { name: /Баня/ }).click();
    await expect(page.getByText("Да продължим ли оттам")).toBeVisible();
    await page
      .locator(".calculator-prompt")
      .getByRole("button", { name: "Продължи", exact: true })
      .click();
    await expect(page.locator(".calculator-step__question")).toContainText(
      "Допълнителни",
    );
  });

  // spec: C4.4-2
  test("hub resume От начало restarts at step one", async ({ page }) => {
    await seedBathroomProgressThroughDemolition(page);
    await page.reload();
    await openHub(page);
    await page.getByRole("button", { name: /Баня/ }).click();
    await page.getByRole("button", { name: "От начало" }).click();
    await assertDevelopedAreaStepOne(page);
  });

  // spec: C4.3-2
  test("progress survives reload in localStorage", async ({
    page,
    context,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    await expect(page.locator(".calculator-step__question")).toContainText(
      "къртене",
    );
    const storedProgress = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      CALC_PROGRESS_BATHROOM_KEY,
    );
    expect(storedProgress).not.toBeNull();
    expect(storedProgress).not.toBe("{}");
    const resumedPage = await context.newPage();
    await resumedPage.goto("/calculator/bathroom");
    await expect(
      resumedPage.locator(".calculator-step__question"),
    ).toContainText("къртене");
    await resumedPage.close();
    await continueManualStep(page);
    await page.reload();
    await openHub(page);
    await page.getByRole("button", { name: /Баня/ }).click();
    await expect(page.getByText("Да продължим ли оттам")).toBeVisible();
  });
});

test.describe("calculator bathroom progress clear", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C4.3-4
  test("Нова калкулация clears progress on the hub", async ({ page }) => {
    await finishBathroomGoldenS1(page);
    await page.getByRole("button", { name: "Нова калкулация" }).click();
    await expect(page).toHaveURL(/\/calculator$/);
    await page.getByRole("button", { name: /Баня/ }).click();
    await expect(
      page.locator(".calculator-step__question").first(),
    ).toBeVisible();
    await expect(page.getByText("Да продължим ли оттам")).not.toBeVisible();
  });
});

test.describe("calculator bathroom hand-off", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C9.2-1
  test("hand-off is written only after the Hook click", async ({ page }) => {
    await finishBathroomGoldenS1(page);
    expect(await readHandoffKey(page)).toBeNull();
    await page
      .getByRole("button", { name: "Изпрати запитване с тази калкулация" })
      .click();
    await expect(page).toHaveURL(/\/contacts$/);
    expect(await readHandoffKey(page)).not.toBeNull();
  });

  // spec: C9.2-2
  test("Нова калкулация clears the hand-off payload", async ({ page }) => {
    await finishBathroomGoldenS1(page);
    await page
      .getByRole("button", { name: "Изпрати запитване с тази калкулация" })
      .click();
    await expect(page).toHaveURL(/\/contacts$/);
    expect(await readHandoffKey(page)).not.toBeNull();
    await page.goBack();
    await page.getByRole("button", { name: "Нова калкулация" }).click();
    await expect(page).toHaveURL(/\/calculator$/);
    expect(await readHandoffKey(page)).toBeNull();
  });

  // spec: C9.2-4
  test("final hook opens contacts after inquiry CTA", async ({ page }) => {
    await finishBathroomGoldenS1(page);
    await page
      .getByRole("button", { name: "Изпрати запитване с тази калкулация" })
      .click();
    await expect(page).toHaveURL(/\/contacts$/);
  });
});

test.describe("calculator bathroom mobile", () => {
  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
    await page.setViewportSize({ width: 390, height: 844 });
  });

  // spec: C9.1-7
  test("SummaryBar hides when the live summary panel is in view", async ({
    page,
  }) => {
    await openBathroom(page);
    await pickDevelopedBand(page, "до 15 м²");
    const bar = page.locator(".calculator-summary-bar");
    await expect(bar).toBeVisible();
    await page.locator(".calculator-summary").scrollIntoViewIfNeeded();
    await expect(bar).toBeHidden();
  });

  // spec: C9.1-4
  test("final summary accordions start closed on mobile", async ({ page }) => {
    await finishBathroomGoldenS1(page);
    await expect(page.getByText(/Какво включва \(\d+\)/)).toBeVisible();
    await expect(
      page.locator("details.calculator-summary__group:not([open])"),
    ).not.toHaveCount(0);
  });
});
