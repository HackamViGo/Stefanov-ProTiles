/**
 * @file production smoke: theme boot without any console errors.
 */

import { expect, test } from "@playwright/test";
import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";

test.describe("theme hydration", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`bootstraps ${theme} without console errors`, async ({ page }) => {
      const consoleErrors = attachConsoleErrorCollector(page);
      await page.addInitScript((choice) => {
        localStorage.setItem("stefanov-theme", choice);
      }, theme);
      await page.goto("/");
      await expect(page.locator("body")).toBeVisible();
      await expect
        .poll(async () =>
          page.evaluate(() => document.documentElement.dataset["theme"]),
        )
        .toBe(theme);
      expect(consoleErrors).toEqual([]);
    });
  }
});
