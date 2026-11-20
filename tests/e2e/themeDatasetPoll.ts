/**
 * @file Shared Playwright polls for theme boot dataset attributes.
 */

import { expect, type Page } from "@playwright/test";

type ThemeDatasetKey = "theme" | "themeChoice";

/**
 * Polls `document.documentElement.dataset` until the named key matches.
 *
 * @param page - Active Playwright page.
 * @param key - `data-theme` or `data-theme-choice` dataset key.
 * @param value - Expected dataset value.
 */
export async function expectHtmlThemeDataset(
  page: Page,
  key: ThemeDatasetKey,
  value: string,
): Promise<void> {
  await expect
    .poll(async () =>
      page.evaluate(
        (datasetKey) => document.documentElement.dataset[datasetKey],
        key,
      ),
    )
    .toBe(value);
}
