/**
 * @file production CSP: no violations on public routes; nonce rotates and matches scripts.
 */

import { expect, test } from "@playwright/test";

/** Public URL paths that must serve HTML under the nonce CSP. */
const PUBLIC_ROUTES = [
  "/",
  "/services",
  "/projects",
  "/price-list",
  "/calculator",
  "/about-us",
  "/contacts",
  "/privacy-policy",
] as const;

function extractCspNonce(csp: string): string {
  const match = /'nonce-([^']+)'/.exec(csp);
  expect(match?.[1], `CSP must include a script nonce: ${csp}`).toBeTruthy();
  return match?.[1] ?? "";
}

test.describe("CSP nonce on public routes", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route} returns 200 with zero CSP violations and zero console errors`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") {
          consoleErrors.push(message.text());
        }
      });
      page.on("pageerror", (error) => {
        consoleErrors.push(String(error));
      });
      await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", () => {
          (
            window as unknown as { __cspViolationCount?: number }
          ).__cspViolationCount =
            ((window as unknown as { __cspViolationCount?: number })
              .__cspViolationCount ?? 0) + 1;
        });
      });

      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("body")).toBeVisible();

      const violationCount = await page.evaluate(
        () =>
          (window as unknown as { __cspViolationCount?: number })
            .__cspViolationCount ?? 0,
      );
      expect(violationCount).toBe(0);
      expect(consoleErrors).toEqual([]);
    });
  }

  test("CSP nonce differs across requests and matches inline script nonces", async ({
    request,
  }) => {
    const first = await request.get("/");
    const second = await request.get("/");
    expect(first.status()).toBe(200);
    expect(second.status()).toBe(200);

    const csp1 = first.headers()["content-security-policy"] ?? "";
    const csp2 = second.headers()["content-security-policy"] ?? "";
    expect(csp1).toBeTruthy();
    expect(csp2).toBeTruthy();
    expect(csp1).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(csp2).not.toMatch(/script-src[^;]*'unsafe-inline'/);

    const nonce1 = extractCspNonce(csp1);
    const nonce2 = extractCspNonce(csp2);
    expect(nonce1).not.toBe(nonce2);

    // Browsers hide nonce from the live DOM; assert against the raw HTML body.
    const html = await first.text();
    const scriptNonceAttrs = [
      ...html.matchAll(/<script\b[^>]*\bnonce=(["'])(.*?)\1/gi),
    ].map((match) => match[2]);
    expect(scriptNonceAttrs.length).toBeGreaterThan(0);
    for (const scriptNonce of scriptNonceAttrs) {
      expect(scriptNonce).toBe(nonce1);
    }
  });
});
