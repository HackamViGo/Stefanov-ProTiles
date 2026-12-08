/**
 * @file price list smoke flow in CI.
 */

import { expect, test } from "@playwright/test";

import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";

test.describe("price list page", () => {
  // spec: P2-1
  test("renders one section heading per catalog section without console errors", async ({
    page,
  }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await page.goto("/price-list");

    const headings = page.getByRole("heading", { level: 2 });
    await expect(headings.first()).toBeVisible();
    const count = await headings.count();
    expect(count).toBeGreaterThanOrEqual(3);

    expect(consoleErrors).toEqual([]);
  });

  // spec: P3-2
  test("shows from_price rows with an от prefix", async ({ page }) => {
    await page.goto("/price-list");
    await expect(
      page.getByText(/от \d/, { exact: false }).first(),
    ).toBeVisible();
  });

  // spec: P3-3
  test("shows badge copy instead of amounts for non-priced rows", async ({
    page,
  }) => {
    await page.goto("/price-list");
    await expect(
      page.getByText("след оглед", { exact: true }).first(),
    ).toBeVisible();
  });
});
