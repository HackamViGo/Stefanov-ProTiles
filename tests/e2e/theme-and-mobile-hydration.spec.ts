/**
 * @file production interactivity: theme menu and mobile nav prove hydration works.
 */

import { expect, test } from "@playwright/test";

import { expectHtmlThemeDataset } from "./themeDatasetPoll";

test.describe("theme menu hydration", () => {
  test("chooses dark, persists across reload, then light and system", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("body")).toBeVisible();

    const desktopTheme = page.locator(".footer__theme");
    await desktopTheme.scrollIntoViewIfNeeded();
    await desktopTheme.getByRole("button", { name: "Тема" }).click();
    // spec: C13-4
    const panelBox = await desktopTheme.getByRole("menu").boundingBox();
    const viewport = page.viewportSize();
    expect(panelBox, "footer theme panel must be rendered").not.toBeNull();
    expect(viewport, "viewport must be set").not.toBeNull();
    if (panelBox === null || viewport === null) return;
    expect(panelBox.x).toBeGreaterThanOrEqual(0);
    expect(panelBox.y).toBeGreaterThanOrEqual(0);
    expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(viewport.width);
    expect(panelBox.y + panelBox.height).toBeLessThanOrEqual(viewport.height);
    await desktopTheme.getByRole("menuitemradio", { name: "Тъмна" }).click();
    await expectHtmlThemeDataset(page, "theme", "dark");
    await expectHtmlThemeDataset(page, "themeChoice", "dark");

    await page.reload();
    await expectHtmlThemeDataset(page, "theme", "dark");

    await desktopTheme.getByRole("button", { name: "Тема" }).click();
    await desktopTheme.getByRole("menuitemradio", { name: "Светла" }).click();
    await expectHtmlThemeDataset(page, "themeChoice", "light");

    await desktopTheme.getByRole("button", { name: "Тема" }).click();
    await desktopTheme.getByRole("menuitemradio", { name: "Системна" }).click();
    await expectHtmlThemeDataset(page, "themeChoice", "system");
  });
});

test.describe("mobile nav hydration", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens and closes the mobile drawer", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Отвори меню" });
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".mobile-nav-drawer--open")).toBeVisible();

    await page.locator(".mobile-nav-backdrop").click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".mobile-nav-drawer--open")).toHaveCount(0);
  });

  // spec: C13-6
  test("opens during peek hint and navigates from a drawer link", async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/");
    await page.evaluate(() => {
      window.sessionStorage.clear();
    });
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Отвори меню" }),
    ).toBeVisible();
    await page.clock.runFor(5100);
    await expect(page.locator(".mobile-nav-drawer--peek")).toHaveCount(1);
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
