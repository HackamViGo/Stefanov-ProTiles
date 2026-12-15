/** @file site header call pill and handset (C13-1..C13-3). */

import { expect, test, type Locator } from "@playwright/test";
import { stubCoarsePointer } from "./helpers/coarsePointer";
import { expectRow, readHeaderRow } from "./helpers/headerRow";

// WHY: CI sets NEXT_PUBLIC_CONTACT_PHONE (ADR-0019); a local run without it
// has no call control to test, so it skips instead of failing.
test.describe("site header call control", () => {
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  // spec: C13-1
  test("desktop header has no theme menu and the pill comes before the CTA", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    await expect(
      page.locator(".site-header .header-actions .theme-menu"),
    ).toHaveCount(0);
    // WHY: the drawer (C13-4) keeps its ThemeMenu in the DOM, hidden from 1024 px.
    await expect(
      page.locator(".site-header .mobile-nav-drawer .theme-menu"),
    ).toBeHidden();
    const pill = page
      .locator(".site-header .header-actions")
      .getByRole("button", { name: "+359 89X XXX XXX" });
    const cta = page
      .locator(".site-header .header-actions")
      .getByRole("link", { name: "Заявете оглед" });
    await expect(pill).toBeVisible();
    await expect(cta).toHaveAttribute("href", "/contacts");
    const pillBox = await pill.boundingBox();
    const ctaBox = await cta.boundingBox();
    if (pillBox === null || ctaBox === null) {
      throw new Error("pill or CTA has no box at 1280px on /");
    }
    expect(pillBox.x + pillBox.width).toBeLessThanOrEqual(ctaBox.x);
  });

  // spec: C13-2
  test("pill bubble opens on click and closes on Esc and outside click", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    const pill = page.getByRole("button", { name: "+359 89X XXX XXX" });
    const bubble = page.locator(".site-header").getByRole("status");
    await pill.click();
    await expect(bubble).toContainText("0894 235 435");
    await page.keyboard.press("Escape");
    await expect(bubble).not.toBeVisible();
    await pill.click();
    await expect(bubble).toBeVisible();
    await page.locator("body").click({ position: { x: 8, y: 400 } });
    await expect(bubble).not.toBeVisible();
  });
});

test.describe("site header call control on touch and mobile", () => {
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  // spec: C13-2
  test("coarse pointer turns the pill into a tel link", async ({ page }) => {
    await stubCoarsePointer(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    const pill = page.getByRole("link", { name: "+359 89X XXX XXX" });
    await expect(pill).toHaveAttribute("href", "tel:+359894235435");
  });

  // spec: C13-3
  test("mobile header shows the handset link and hides the pill", async ({
    page,
  }) => {
    await stubCoarsePointer(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const handset = page
      .locator(".site-header")
      .getByRole("link", { name: "Обадете се" });
    await expect(handset).toHaveAttribute("href", "tel:+359894235435");
    await expect(handset).toBeVisible();
    await expect(
      page.locator(".site-header").getByText("+359 89X XXX XXX"),
    ).not.toBeVisible();
  });

  // spec: K2-4
  test("mobile header handset on a fine pointer shows the number, no navigation", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const handset = page
      .locator(".site-header")
      .getByRole("button", { name: "Обадете се" });
    await handset.click();
    await expect(
      page.locator(".site-header").getByRole("status"),
    ).toContainText("0894 235 435");
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("site header call control at 1024px", () => {
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  // spec: C13-1
  test("at 1024px the pill is a round handset and nothing leaves the screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 720 });
    await page.goto("/");
    const actions = page.locator(".site-header .header-actions");
    const pill = actions.getByRole("button", { name: "+359 89X XXX XXX" });
    const cta = actions.getByRole("link", { name: "Заявете оглед" });
    await expect(pill).toBeVisible();
    await expect(cta).toBeInViewport({ ratio: 1 });
    const pillBox = await pill.boundingBox();
    if (pillBox === null) throw new Error("pill has no box at 1024px on /");
    expect(pillBox.width).toBeLessThanOrEqual(48.5);
    const links = await page
      .locator(".site-nav--desktop a")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    const first = links[0];
    if (first === undefined) throw new Error("no desktop nav links at 1024px");
    for (const height of links) expect(height).toBeCloseTo(first, 0);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await pill.click();
    await expect(
      page.locator(".site-header").getByRole("status"),
    ).toContainText("0894 235 435");
  });
});

test.describe("site header mobile row with a large system font", () => {
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  // spec: C13-3
  test("row at 360px with a 125% system font: the name never reaches the buttons", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    await page.addStyleTag({ content: "html { font-size: 125%; }" });
    const r = await readHeaderRow(page, true);
    if (r.name === null) throw new Error("brand name box missing");
    expectRow([r.toggle, r.mark, r.name, r.handset, r.cta], 360, r.cta);
    expect(r.handset.x - (r.name.x + r.name.width)).toBeGreaterThanOrEqual(8);
  });
});

test.describe("site header mobile row", () => {
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  for (const width of [360, 375, 400, 768]) {
    // spec: C13-3
    test(`row at ${String(width)}px: one line, no overlap, 8px before the buttons`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const r = await readHeaderRow(page, true);
      if (r.name === null) throw new Error("brand name box missing");
      expectRow([r.toggle, r.mark, r.name, r.handset, r.cta], width, r.cta);
      expect(r.handset.x - (r.name.x + r.name.width)).toBeGreaterThanOrEqual(8);
    });
  }

  // spec: C13-3
  test("row at 320px: brand name hidden, the rest fit", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/");
    const r = await readHeaderRow(page, false);
    expectRow([r.toggle, r.mark, r.handset, r.cta], 320, r.cta);
  });

  for (const [width, toggleW, handsetW] of [
    [360, 32, 38],
    [400, 40, 42],
    [768, 40, 42],
  ] as const) {
    // spec: C13-3
    test(`sizes at ${String(width)}px: menu ${String(toggleW)}, handset ${String(handsetW)}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const r = await readHeaderRow(page, true);
      expect(Math.abs(r.toggle.width - toggleW)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(r.handset.width - handsetW)).toBeLessThanOrEqual(0.5);
    });
  }

  // spec: C13-5
  test("the menu button opens the drawer and reports aria-expanded", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Отвори меню" });
    await expect(toggle).toHaveCount(1);
    await toggle.click();
    await expect(page.locator(".mobile-nav-drawer--open")).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  });
});

// WHY: CSS animations ignore the fake clock, so the animation is paused at
// 800 ms (inside the 35%-65% hold of the 1.6 s keyframes) and measured.
async function measurePeekHold(drawer: Locator): Promise<number> {
  return drawer.evaluate((el) => {
    const animation = el.getAnimations()[0];
    if (animation === undefined) throw new Error("peek has no animation");
    animation.pause();
    animation.currentTime = 800;
    const m41 = new DOMMatrix(getComputedStyle(el).transform).m41;
    return el.getBoundingClientRect().width + m41;
  });
}

test.describe("site header drawer peek", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  const PEEK = ".mobile-nav-drawer--peek";

  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Отвори меню" }),
    ).toBeVisible();
  });

  // spec: C13-6
  test("peeks after 5 s by 6-7% of the screen width", async ({ page }) => {
    await page.clock.runFor(4500);
    await expect(page.locator(PEEK)).toHaveCount(0);
    await page.clock.runFor(600);
    await expect(page.locator(PEEK)).toHaveCount(1);
    const visible = await measurePeekHold(page.locator(PEEK));
    expect(visible).toBeGreaterThanOrEqual(0.06 * 390);
    expect(visible).toBeLessThanOrEqual(0.07 * 390);
  });

  // spec: C13-6
  test("does not peek again on the next page of the visit", async ({
    page,
  }) => {
    await page.clock.runFor(5100);
    await expect(page.locator(PEEK)).toHaveCount(1);
    await page.clock.runFor(2000);
    await expect(page.locator(PEEK)).toHaveCount(0);
    // WHY: a full page load, without opening the drawer, so only the
    // once-per-visit memory written by the peek can stop a second peek.
    await page.goto("/services");
    await expect(
      page.getByRole("button", { name: "Отвори меню" }),
    ).toBeVisible();
    await page.clock.runFor(10_000);
    await expect(page.locator(PEEK)).toHaveCount(0);
  });

  // spec: C13-6
  test("does not peek with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Отвори меню" }),
    ).toBeVisible();
    await page.clock.runFor(10_000);
    await expect(page.locator(PEEK)).toHaveCount(0);
  });

  // spec: C13-6
  test("does not peek after the drawer was opened once", async ({ page }) => {
    await page.clock.runFor(2000);
    await page.getByRole("button", { name: "Отвори меню" }).click();
    await expect(page.locator(".mobile-nav-drawer--open")).toBeVisible();
    await page.clock.runFor(1000);
    await page.locator(".mobile-nav-backdrop").click();
    await expect(page.locator(".mobile-nav-drawer--open")).toHaveCount(0);
    await page.clock.runFor(12_000);
    await expect(page.locator(PEEK)).toHaveCount(0);
  });
});

test.describe("footer theme menu on a small phone", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  // spec: C13-4
  test("the open panel stays fully on screen at 360px", async ({ page }) => {
    await page.goto("/");
    const theme = page.locator(".footer__theme");
    await theme.scrollIntoViewIfNeeded();
    await theme.getByRole("button", { name: "Тема" }).click();
    await expect(theme.getByRole("menu")).toBeInViewport({ ratio: 1 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("site header drawer position", () => {
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  // spec: C13-7
  test("the open drawer sits below the header and ☰ closes it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const toggle = page.locator(".header-menu-toggle");
    await toggle.click();
    const drawer = page.locator(".mobile-nav-drawer--open");
    await expect(drawer).toBeVisible();
    await page.waitForTimeout(600);
    const header = await page.locator(".site-header").boundingBox();
    const box = await drawer.boundingBox();
    if (header === null || box === null)
      throw new Error("no header or drawer box");
    expect(box.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
    const backdrop = await page.locator(".mobile-nav-backdrop").boundingBox();
    if (backdrop === null) throw new Error("no backdrop box");
    expect(backdrop.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
    const toggleBox = await toggle.boundingBox();
    if (toggleBox === null) throw new Error("no toggle box");
    const topEl = await page.evaluate(
      ([x, y]) =>
        document
          .elementFromPoint(x ?? 0, y ?? 0)
          ?.closest("button")
          ?.getAttribute("aria-expanded") ?? null,
      [toggleBox.x + toggleBox.width / 2, toggleBox.y + toggleBox.height / 2],
    );
    expect(topEl).toBe("true");
    await toggle.click();
    await expect(page.locator(".mobile-nav-drawer--open")).toHaveCount(0);
  });
});
