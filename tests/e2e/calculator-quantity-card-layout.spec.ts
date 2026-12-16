/** @file selected QuantityCard keeps its grid cell (SPEC C6-4). */

import { expect, test, type Locator, type Page } from "@playwright/test";

import {
  clearCalculatorStorage,
  openBathroom,
  openHub,
  pickDevelopedBand,
} from "./helpers/calculatorFlow";

const TWO_COLUMN_VIEWPORT = { width: 768, height: 900 };

type Box = { x: number; y: number; width: number; height: number };

type LayoutSnapshot = {
  quantity: Box;
  neighbour: Box;
  below: Box;
};

async function boxOf(locator: Locator): Promise<Box> {
  const raw = await locator.boundingBox();
  expect(raw).not.toBeNull();
  return raw as Box;
}

async function captureLayout(
  quantityCard: Locator,
  neighbourCard: Locator,
  belowCard: Locator,
): Promise<LayoutSnapshot> {
  return {
    quantity: await boxOf(quantityCard),
    neighbour: await boxOf(neighbourCard),
    below: await boxOf(belowCard),
  };
}

function assertQuantityCardKeepsGridCell(
  before: LayoutSnapshot,
  after: LayoutSnapshot,
): void {
  expect(after.quantity.x).toBeCloseTo(before.quantity.x, 0);
  expect(after.quantity.width).toBeCloseTo(before.quantity.width, 0);
  expect(after.neighbour.x).toBeCloseTo(before.neighbour.x, 0);
  expect(after.neighbour.y).toBeCloseTo(before.neighbour.y, 0);
  expect(after.below.y).toBeGreaterThan(before.below.y);
}

async function selectQuantityCard(card: Locator): Promise<void> {
  await card.locator(".calculator-option__button").click();
  await expect(card.locator(".calculator-option__field")).toBeVisible();
}

async function openBathroomDemolitionStep(page: Page): Promise<Locator> {
  await openBathroom(page);
  await pickDevelopedBand(page, "до 15 м²");
  await expect(page.locator(".calculator-step__question")).toContainText(
    "къртене",
  );
  return page
    .locator(".calculator-options")
    .first()
    .locator(".calculator-option");
}

async function openInteriorPreparationDemolitionGrid(
  page: Page,
): Promise<Locator> {
  await openHub(page);
  await page.getByRole("button", { name: /^Интериор/ }).click();
  await page.getByRole("radio", { name: /Кухня/ }).click();
  await page.getByRole("button", { name: "Продължете" }).click();
  await page.getByRole("radio", { name: /Гранитогрес до 60×60 см/ }).click();
  await page.locator(".calculator-option--selected input").fill("20");
  await page.getByRole("radio", { name: /Право полагане/ }).click();
  await page.getByRole("button", { name: "Продължете" }).click();
  await expect(page.locator(".calculator-step__question")).toContainText(
    "Подготовка и къртене",
  );
  return page
    .locator(".calculator-group")
    .filter({ has: page.getByText("Къртене", { exact: true }) })
    .locator(".calculator-option");
}

async function openExteriorTilesPrepGrid(page: Page): Promise<Locator> {
  await openHub(page);
  await page.getByRole("button", { name: /^Екстериор/ }).click();
  await page.getByRole("radio", { name: /Плочки/ }).click();
  await page.getByRole("radio", { name: /Открита тераса/ }).click();
  await page.getByRole("button", { name: "Продължете" }).click();
  await page.getByRole("radio", { name: /до 60×60/ }).click();
  await page.getByRole("radio", { name: /^Площ$/ }).click();
  await page.locator(".calculator-option--selected input").fill("25");
  await page.getByRole("button", { name: "Продължете" }).click();
  await expect(page.locator(".calculator-step__question")).toContainText(
    "Подготовка и довършителни",
  );
  return page
    .locator(".calculator-group")
    .filter({ has: page.getByText("Основа и хидроизолация", { exact: true }) })
    .locator(".calculator-option");
}

async function openStaircasePlinthGrid(page: Page): Promise<Locator> {
  await openHub(page);
  await page.getByRole("button", { name: /^Стълбище/ }).click();
  await page
    .getByRole("radio", {
      name: /Монтаж на стъпало от плочки\/гранитогрес с чело/,
    })
    .click();
  await page.getByRole("button", { name: /Брой стъпала/ }).click();
  await page.locator(".calculator-option--selected input").first().fill("10");
  await page.getByRole("button", { name: /Ширина на стъпало/ }).click();
  await page.locator(".calculator-option--selected input").last().fill("100");
  await page.getByRole("radio", { name: /Права \(\+0 %\)/ }).click();
  await page.getByRole("button", { name: "Продължете" }).click();
  await page.getByRole("button", { name: "Продължете" }).click();
  await expect(page.locator(".calculator-step__question")).toContainText(
    "Цокъл и обработка",
  );
  return page
    .locator(".calculator-group")
    .filter({ has: page.getByText("Цокъл", { exact: true }) })
    .locator(".calculator-option");
}

async function assertBranchQuantityLayout(
  cards: Locator,
  quantityIndex: number,
  neighbourIndex: number,
  belowIndex: number,
): Promise<void> {
  const quantityCard = cards.nth(quantityIndex);
  const neighbourCard = cards.nth(neighbourIndex);
  const belowCard = cards.nth(belowIndex);
  // Boxes are viewport coordinates: bring the clicked control into view first,
  // so the click itself does not scroll the page between the two snapshots.
  await quantityCard
    .locator(".calculator-option__button")
    .scrollIntoViewIfNeeded();
  const before = await captureLayout(quantityCard, neighbourCard, belowCard);
  await selectQuantityCard(quantityCard);
  const after = await captureLayout(quantityCard, neighbourCard, belowCard);
  assertQuantityCardKeepsGridCell(before, after);
}

test.describe("calculator quantity card grid layout", () => {
  test.use({ viewport: TWO_COLUMN_VIEWPORT });

  test.beforeEach(async ({ page }) => {
    await clearCalculatorStorage(page);
  });

  // spec: C6-4
  test("bathroom demolition step keeps the selected card in its column", async ({
    page,
  }) => {
    const cards = await openBathroomDemolitionStep(page);
    await assertBranchQuantityLayout(cards, 0, 1, 2);
  });

  // spec: C6-4
  test("interior preparation demolition keeps the selected card in its column", async ({
    page,
  }) => {
    const cards = await openInteriorPreparationDemolitionGrid(page);
    await assertBranchQuantityLayout(cards, 0, 1, 2);
  });

  // spec: C6-4
  test("exterior tiles prep keeps the selected card in its column", async ({
    page,
  }) => {
    const cards = await openExteriorTilesPrepGrid(page);
    await assertBranchQuantityLayout(cards, 0, 1, 2);
  });

  // spec: C6-4
  test("staircase plinth step keeps the selected card in its column", async ({
    page,
  }) => {
    const cards = await openStaircasePlinthGrid(page);
    await assertBranchQuantityLayout(cards, 0, 1, 2);
  });
});
