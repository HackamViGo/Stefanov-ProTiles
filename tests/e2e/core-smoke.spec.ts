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

  test("/home permanently redirects to canonical /", async ({ page }) => {
    const response = await page.goto("/home");
    expect(response?.status()).toBeLessThan(400);
    await expect(page).toHaveURL(/\/$/);
  });

  /** RESIDUAL (jscpd): e2e 404 journeys share Playwright expects — extraction would obscure per-route intent. */
  test("unknown paths render branded not-found", async ({ page }) => {
    const response = await page.goto("/not-a-real-page");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Страницата не е намерена" }),
    ).toBeVisible();
    await expect(page.locator("header.site-header")).toBeVisible();
  });

  test("unknown service slug returns not-found", async ({ page }) => {
    const response = await page.goto("/services/not-a-slug");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "Страницата не е намерена" }),
    ).toBeVisible();
  });
});
