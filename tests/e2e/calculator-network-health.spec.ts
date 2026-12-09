/** @file calculator and home routes: no failed network or console errors (SPEC C11-5). */

import { expect, test } from "@playwright/test";

import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";

const ROUTES = ["/", "/calculator", "/calculator/bathroom"] as const;

test.describe("calculator network health", () => {
  for (const route of ROUTES) {
    // spec: C11-5
    test(`no 4xx/5xx or console errors on ${route}`, async ({ page }) => {
      const consoleErrors = attachConsoleErrorCollector(page);
      const failedResponses: string[] = [];
      page.on("response", (response) => {
        const status = response.status();
        if (status >= 400) {
          failedResponses.push(`${String(status)} ${response.url()}`);
        }
      });
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      expect(failedResponses, failedResponses.join("\n")).toEqual([]);
      expect(consoleErrors, consoleErrors.join("\n")).toEqual([]);
    });
  }
});
