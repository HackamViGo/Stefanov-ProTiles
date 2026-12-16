/** @file touch on a phone: nothing blocks the page, the edge swipe opens the drawer (C13-5, K2-2). */

import { expect, test, type Page } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

// WHY: Playwright has no swipe call; the CDP touch events are what a finger sends.
async function swipe(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [from],
  });
  const steps = 6;
  for (let i = 1; i <= steps; i += 1) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        {
          x: from.x + ((to.x - from.x) * i) / steps,
          y: from.y + ((to.y - from.y) * i) / steps,
        },
      ],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
}

test.describe("mobile touch", () => {
  // spec: K2-2
  test("a tap ticks the consent checkbox on the contact form", async ({
    page,
  }) => {
    await page.goto("/contacts");
    const consent = page.locator("#contact-consent");
    await consent.scrollIntoViewIfNeeded();
    const box = await consent.boundingBox();
    if (box === null) throw new Error("no consent checkbox box on /contacts");
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(consent).toBeChecked();
  });

  // spec: C13-5
  test("a tap on the edge strip opens the drawer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".header-menu-toggle")).toBeVisible();
    await page.touchscreen.tap(4, 400);
    await expect(page.locator(".mobile-nav-drawer--open")).toBeVisible();
  });

  // spec: C13-5
  test("no page content sits under the edge strip", async ({ page }) => {
    for (const path of ["/", "/contacts"]) {
      await page.goto(path);
      const edge = await page.locator(".mobile-nav-edge").boundingBox();
      if (edge === null) throw new Error(`no edge strip box on ${path}`);
      const overlap = await page.evaluate((limit) => {
        const hits: string[] = [];
        for (const el of document.querySelectorAll(
          "main a, main button, main input, main select, main textarea, .footer a, .footer button",
        )) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.left < limit) {
            hits.push(`${el.tagName}.${el.className} left=${String(r.left)}`);
          }
        }
        return hits;
      }, edge.x + edge.width);
      expect(overlap, `controls under the strip on ${path}`).toEqual([]);
    }
  });

  // spec: C13-5
  test("a swipe from the left edge opens the drawer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".header-menu-toggle")).toBeVisible();
    await swipe(page, { x: 4, y: 400 }, { x: 160, y: 400 });
    await expect(page.locator(".mobile-nav-drawer--open")).toBeVisible();
  });

  // spec: C13-5
  test("a swipe that starts inside the page does not open the drawer", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator(".header-menu-toggle")).toBeVisible();
    await swipe(page, { x: 120, y: 400 }, { x: 300, y: 400 });
    await expect(page.locator(".mobile-nav-drawer--open")).toHaveCount(0);
  });
});
