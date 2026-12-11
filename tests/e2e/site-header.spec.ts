/** @file site header call pill and handset (C13-1..C13-3). */

import { expect, test } from "@playwright/test";
import { stubCoarsePointer } from "./helpers/coarsePointer";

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
      .getByRole("link", { name: "Заяви оглед" });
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
});
