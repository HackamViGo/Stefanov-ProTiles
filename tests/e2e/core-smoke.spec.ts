/**
 * @file core public journeys against next start.
 */

import { expect, test } from "@playwright/test";

test.describe("core journeys", () => {
  test("home responds with a document title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/.+/);
    await expect(page.locator("body")).toBeVisible();
  });

  test("calculator hub renders a primary heading", async ({ page }) => {
    await page.goto("/calculator");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("contacts exposes hero copy and document title", async ({ page }) => {
    await page.goto("/contacts");
    await expect(page).toHaveTitle(/Контакти/);
    await expect(
      page.getByRole("heading", { name: "Заявете оглед" }),
    ).toBeVisible();
  });

  test("projects gallery route loads", async ({ page }) => {
    await page.goto("/projects");
    await expect(page).toHaveURL(/\/projects/);
    await expect(page.locator("main")).toBeVisible();
  });
});
