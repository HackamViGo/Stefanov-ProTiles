/** @file PageHero eyebrow visibility follows the viewport (SPEC C3-7). */

import { expect, test, type Locator, type Page } from "@playwright/test";

import { clearCalculatorStorage, openBathroom } from "./helpers/calculatorFlow";

const MOBILE_VIEWPORT = { width: 375, height: 667 };
const DESKTOP_VIEWPORT = { width: 1280, height: 720 };

const CONTACTS_EYEBROW = "СВЪРЖЕТЕ СЕ С НАС";
/** Short branch label from `content/calculator/bathroom.json` `finalBg.eyebrowBg`. */
const BATHROOM_BRANCH_EYEBROW = "Баня";

function pageHeroEyebrow(page: Page, label: string): Locator {
  return page.locator(".page-hero .eyebrow").filter({ hasText: label });
}

async function assertEyebrowHiddenThenVisible(
  eyebrow: Locator,
  page: Page,
): Promise<void> {
  await expect(eyebrow).toHaveCount(1);
  await expect(eyebrow).toBeHidden();
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await expect(eyebrow).toBeVisible();
}

test.describe("PageHero viewport eyebrow", () => {
  // spec: C3-7
  test("contacts keeps eyebrow in the DOM, hidden at 375px and visible at 1280px", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_VIEWPORT);
    await page.goto("/contacts");
    await expect(
      page.getByRole("heading", { level: 1, name: "Заявете оглед" }),
    ).toBeVisible();
    await assertEyebrowHiddenThenVisible(
      pageHeroEyebrow(page, CONTACTS_EYEBROW),
      page,
    );
  });

  // spec: C3-7
  test("bathroom branch keeps eyebrow in the DOM, hidden at 375px and visible at 1280px", async ({
    page,
  }) => {
    await clearCalculatorStorage(page);
    await page.setViewportSize(MOBILE_VIEWPORT);
    await openBathroom(page);
    await expect(
      page.getByRole("heading", { level: 1, name: "Калкулатор — Баня" }),
    ).toBeVisible();
    await assertEyebrowHiddenThenVisible(
      pageHeroEyebrow(page, BATHROOM_BRANCH_EYEBROW),
      page,
    );
  });
});
