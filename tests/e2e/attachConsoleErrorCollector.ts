/**
 * @file shared Playwright helper that records console and page errors.
 */

import type { Page } from "@playwright/test";

/**
 * Attaches listeners that collect browser console errors and uncaught page errors.
 *
 * @param page - Playwright page under test.
 * @returns Mutable array that fills as errors arrive.
 */
export function attachConsoleErrorCollector(page: Page): string[] {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => {
    consoleErrors.push(String(error));
  });
  return consoleErrors;
}
