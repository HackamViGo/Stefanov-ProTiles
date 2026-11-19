/**
 * @file production interactivity: theme menu and mobile nav prove hydration works.
 */

import { expect, test } from "@playwright/test";

test.describe("theme menu hydration", () => {
  test("chooses dark, persists across reload, then light and system", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("body")).toBeVisible();

    const desktopTheme = page.locator(".header-actions__theme").first();
    await desktopTheme.getByRole("button", { name: "Тема" }).click();
    await desktopTheme.getByRole("menuitemradio", { name: "Тъмна" }).click();
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset["theme"]),
      )
      .toBe("dark");
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset["themeChoice"]),
      )
      .toBe("dark");

    await page.reload();
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset["theme"]),
      )
      .toBe("dark");

    await desktopTheme.getByRole("button", { name: "Тема" }).click();
    await desktopTheme.getByRole("menuitemradio", { name: "Светла" }).click();
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset["themeChoice"]),
      )
      .toBe("light");

    await desktopTheme.getByRole("button", { name: "Тема" }).click();
    await desktopTheme.getByRole("menuitemradio", { name: "Системна" }).click();
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.dataset["themeChoice"]),
      )
      .toBe("system");
  });
});

test.describe("mobile nav hydration", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens and closes the mobile drawer", async ({ page }) => {
    await page.goto("/");
    const edge = page.getByRole("button", { name: "Отвори меню" });
    await expect(edge).toBeVisible();
    await edge.click();
    await expect(edge).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".mobile-nav-drawer--open")).toBeVisible();

    await page.locator(".mobile-nav-backdrop").click();
    await expect(edge).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".mobile-nav-drawer--open")).toHaveCount(0);
  });

  test("opens during peek hint and navigates from a drawer link", async ({
    page,
  }) => {
    await page.goto("/");
    await page.evaluate(() => {
      window.sessionStorage.clear();
    });
    await page.reload();
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: "Отвори меню" }).click();
    await expect(page.locator(".mobile-nav-drawer--open")).toBeVisible();
    await expect(page.locator(".mobile-nav-drawer--peek")).toHaveCount(0);
    const linkX = await page.evaluate(() => {
      const link = document.querySelector(
        ".site-nav--mobile a[href='/services']",
      );
      return link?.getBoundingClientRect().x ?? -999;
    });
    expect(linkX).toBeGreaterThan(0);
    await page
      .locator(".site-nav--mobile a[href='/services']")
      .click({ force: true });
    await expect(page).toHaveURL(/\/services/);
  });
});
