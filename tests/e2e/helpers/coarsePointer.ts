/** @file Playwright helper that makes the page report a coarse pointer. */

import type { Page } from "@playwright/test";

/**
 * Stubs `matchMedia("(pointer: coarse)")` to match, before the page loads.
 *
 * @param page - The Playwright page to stub.
 */
export async function stubCoarsePointer(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query: string) => {
      if (query === "(pointer: coarse)") {
        return {
          matches: true,
          media: query,
          onchange: null,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
          dispatchEvent: () => true,
        } as unknown as MediaQueryList;
      }
      return original(query);
    };
  });
}
