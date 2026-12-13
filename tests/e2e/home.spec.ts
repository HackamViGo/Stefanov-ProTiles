/** @file home page layout: no sideways scroll and section order (C14-1, C14-2). */

import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { width: 360, height: 800 },
  // WHY: 751-775 px once overflowed (final CTA row); tablet portrait guards it.
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`home at ${String(viewport.width)}px`, () => {
    test.use({ viewport });

    // spec: C14-2
    test("never scrolls sideways", async ({ page }) => {
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    // spec: C14-1
    test("sections run hero, trust, services, process, final CTA, projects", async ({
      page,
    }) => {
      await page.goto("/");
      const selectors = [
        "section.hero",
        "section.trust-strip",
        "section#services",
        "section#process",
        "section#contacts-cta",
        'section[aria-labelledby="projects-heading"]',
      ];
      const tops: number[] = [];
      for (const selector of selectors) {
        const box = await page.locator(`main ${selector}`).boundingBox();
        if (box === null) {
          throw new Error(
            `no box for ${selector} at ${String(viewport.width)}px`,
          );
        }
        tops.push(box.y);
      }
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
    });
  });
}
