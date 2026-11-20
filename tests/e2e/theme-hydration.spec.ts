/**
 * @file production smoke: theme boot without any console errors.
 */

import { expect, test } from "@playwright/test";
import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";
import { expectHtmlThemeDataset } from "./themeDatasetPoll";

test.describe("theme hydration", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`bootstraps ${theme} without console errors`, async ({ page }) => {
      const consoleErrors = attachConsoleErrorCollector(page);
      await page.addInitScript((choice) => {
        localStorage.setItem("stefanov-theme", choice);
      }, theme);
      await page.goto("/");
      await expect(page.locator("body")).toBeVisible();
      await expectHtmlThemeDataset(page, "theme", theme);
      expect(consoleErrors).toEqual([]);
    });
  }
});
