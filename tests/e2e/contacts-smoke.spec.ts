/** @file contacts page smoke in CI. */

// /contacts uses force-dynamic so NEXT_PUBLIC_* are read at request time; export
// NEXT_PUBLIC_CONTACT_PHONE for next start when exercising call actions (issue #92).

import { expect, test, type Page } from "@playwright/test";

import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";

async function submitValidContactForm(page: Page): Promise<void> {
  await page.locator("#contact-name").fill("Тест");
  await page.locator("#contact-phone").fill("0894235435");
  await page.locator("#contact-consent").check();
  await page.getByRole("button", { name: "Изпрати запитване" }).click();
}

const UNAVAILABLE_COPY =
  "Приемът на запитвания онлайн все още не е активиран. Обадете се или пишете на посочения имейл.";

function isIgnoredSubmitSideEffectRequest(
  url: string,
  headers: Record<string, string>,
): boolean {
  if (url.includes("/_next/static/") || url.includes("/_next/image")) {
    return true;
  }
  if (headers["rsc"] === "1" || headers["next-router-prefetch"] === "1") {
    return true;
  }
  return headers["purpose"] === "prefetch";
}

test.describe("contacts page", () => {
  // spec: K3-2
  test("valid submit shows the unavailable notice without console errors", async ({
    page,
  }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await page.goto("/contacts");
    await expect(
      page.getByRole("heading", { level: 1, name: "Заявете оглед" }),
    ).toBeVisible();
    await submitValidContactForm(page);
    await expect(page.getByText(UNAVAILABLE_COPY)).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  // spec: K6-1
  test("required fields show validation errors before submit notice", async ({
    page,
  }) => {
    await page.goto("/contacts");
    await page.getByRole("button", { name: "Изпрати запитване" }).click();
    await expect(
      page
        .getByText("Попълнете задължителните полета.", { exact: true })
        .first(),
    ).toBeVisible();
    await expect(page.getByText(UNAVAILABLE_COPY)).not.toBeVisible();
  });

  // spec: K3-1
  test("valid submit does not send network requests", async ({ page }) => {
    const sentRequests: string[] = [];
    let recordFromSubmit = false;
    page.on("request", (request) => {
      if (!recordFromSubmit) {
        return;
      }
      const headers = request.headers();
      if (isIgnoredSubmitSideEffectRequest(request.url(), headers)) {
        return;
      }
      sentRequests.push(`${request.method()} ${request.url()}`);
    });
    await page.goto("/contacts");
    await page.locator("#contact-name").fill("Тест");
    await page.locator("#contact-phone").fill("0894235435");
    await page.locator("#contact-consent").check();
    recordFromSubmit = true;
    await page.getByRole("button", { name: "Изпрати запитване" }).click();
    await expect(page.getByText(UNAVAILABLE_COPY)).toBeVisible();
    expect(sentRequests).toEqual([]);
  });
});

test.describe("contacts call button", () => {
  // WHY: CI sets NEXT_PUBLIC_CONTACT_PHONE (ADR-0019); a local run without it
  // has no channels to test, so it skips instead of failing.
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  // spec: K2-4
  test("desktop bubble opens on click and dismisses on Esc and outside click", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/contacts");
    const callButton = page.getByRole("button", { name: "Обадете се" });
    await callButton.click();
    const bubble = page.getByRole("status");
    await expect(bubble).toContainText("0894 235 435");
    await page.keyboard.press("Escape");
    await expect(bubble).not.toBeVisible();
    await callButton.click();
    await expect(bubble).toBeVisible();
    await page.locator("body").click({ position: { x: 8, y: 8 } });
    await expect(bubble).not.toBeVisible();
  });

  // spec: K2-4
  test("coarse pointer renders a tel link", async ({ page }) => {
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
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/contacts");
    const link = page.getByRole("link", { name: "Обадете се" });
    await expect(link).toHaveAttribute("href", "tel:+359894235435");
  });
});
