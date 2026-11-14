/**
 * @file production smoke: theme boot without hydration console errors.
 */

import { expect, test } from "@playwright/test";

const HYDRATION_PATTERN =
  /hydration|did not match|text content does not match/i;

test.describe("theme hydration", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`bootstraps ${theme} without hydration errors`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") {
          consoleErrors.push(message.text());
        }
      });
      await page.addInitScript((choice) => {
        localStorage.setItem("stefanov-theme", choice);
      }, theme);
      await page.goto("/");
      await expect(page.locator("body")).toBeVisible();
      const hydrationErrors = consoleErrors.filter((line) =>
        HYDRATION_PATTERN.test(line),
      );
      expect(hydrationErrors).toEqual([]);
    });
  }
});
