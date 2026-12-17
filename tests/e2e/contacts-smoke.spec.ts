/** @file contacts page smoke in CI. */

// /kontakti uses force-dynamic so NEXT_PUBLIC_* are read at request time; export
// NEXT_PUBLIC_CONTACT_PHONE for next start when exercising call actions (issue #92).

import { expect, test, type Locator, type Page } from "@playwright/test";

import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";
import {
  clearCalculatorStorage,
  finishBathroomGoldenS1,
} from "./helpers/calculatorFlow";
import { bathroomHandoffPayloadFixture } from "../helpers/handoffPayloadFixture";
import { stubCoarsePointer } from "./helpers/coarsePointer";

async function submitValidContactForm(page: Page): Promise<void> {
  await page.locator("#contact-name").fill("Тест");
  await page.locator("#contact-phone").fill("0894235435");
  await page.locator("#contact-consent").check();
  await page.getByRole("button", { name: "Изпратете запитване" }).click();
}

const UNAVAILABLE_COPY =
  "Приемът на запитвания онлайн все още не е активиран. Моля, обадете се по телефона.";

const CALC_HANDOFF_STORAGE_KEY = "calc:handoff";

const seededHandoffPayload = {
  ...bathroomHandoffPayloadFixture,
  savedAt: Date.now(),
};

async function seedHandoff(page: Page): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, value);
    },
    {
      key: CALC_HANDOFF_STORAGE_KEY,
      value: JSON.stringify(seededHandoffPayload),
    },
  );
}

async function expectSummaryBarLayout(
  bar: Locator,
  toggle: Locator,
): Promise<void> {
  const label = bar.locator(".calculator-summary-bar__total-label");
  const price = bar.locator(".calculator-summary-bar__total");
  const [barBox, labelBox, priceBox, toggleBox] = await Promise.all([
    bar.boundingBox(),
    label.boundingBox(),
    price.boundingBox(),
    toggle.boundingBox(),
  ]);
  if (
    barBox === null ||
    labelBox === null ||
    priceBox === null ||
    toggleBox === null
  ) {
    throw new Error("summary bar parts have no box at 375px on /kontakti");
  }
  // the label is one line; the price is big and centered under the label text
  expect(labelBox.height).toBeLessThan(26);
  expect(
    await price.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(28);
  expect(
    Math.abs(
      priceBox.x + priceBox.width / 2 - (labelBox.x + labelBox.width / 2),
    ),
  ).toBeLessThan(2);
  // the button stays inside the bar and is small
  expect(toggleBox.x + toggleBox.width).toBeLessThanOrEqual(
    barBox.x + barBox.width,
  );
  expect(toggleBox.height).toBeLessThan(44);
}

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
  // WHY: with an inquiry email the submit opens the mail dialog instead (K3-1);
  // CI leaves the variable unset (ADR-0039), so this path runs there.
  test.skip(
    Boolean(process.env["NEXT_PUBLIC_CONTACT_EMAIL"]),
    "valid submit opens the mail dialog when NEXT_PUBLIC_CONTACT_EMAIL is set",
  );

  // spec: K3-2
  test("valid submit shows the unavailable notice without console errors", async ({
    page,
  }) => {
    const consoleErrors = attachConsoleErrorCollector(page);
    await page.goto("/kontakti");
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
    await page.goto("/kontakti");
    await page.getByRole("button", { name: "Изпратете запитване" }).click();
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
    await page.goto("/kontakti");
    await page.locator("#contact-name").fill("Тест");
    await page.locator("#contact-phone").fill("0894235435");
    await page.locator("#contact-consent").check();
    recordFromSubmit = true;
    await page.getByRole("button", { name: "Изпратете запитване" }).click();
    await expect(page.getByText(UNAVAILABLE_COPY)).toBeVisible();
    expect(sentRequests).toEqual([]);
  });
});

test.describe("contacts calculator hand-off plain", () => {
  // spec: K4-1
  test("renders the plain page when storage has no payload", async ({
    page,
  }) => {
    await page.goto("/kontakti");
    await expect(
      page.getByRole("heading", { level: 1, name: "Заявете оглед" }),
    ).toBeVisible();
    await expect(page.locator('[data-handoff-state="none"]')).toBeVisible();
    await expect(page.locator(".calculator-summary--embedded")).toHaveCount(0);
    await expect(
      page.getByText("Ориентировъчна цена", { exact: true }),
    ).toHaveCount(0);
    await expect(page.locator("#contact-message")).toHaveValue("");
  });
});

test.describe("contacts calculator hand-off seeded", () => {
  // spec: K4-2, K4-3, K4-5
  test("seeds hand-off and shows board, total, message and service", async ({
    page,
  }) => {
    await seedHandoff(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/kontakti?from=calculator");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Изпратете калкулацията си",
      }),
    ).toBeVisible();
    const board = page.locator(".calculator-summary--embedded");
    await expect(
      board.getByText("Баня до 15 м²", { exact: true }),
    ).toBeVisible();
    await expect(board.getByText("от 1250 €").first()).toBeVisible();
    await expect(board.getByText("Ориентировъчна цена")).toBeVisible();
    await expect(
      board.getByText("Какво включва", { exact: true }),
    ).toBeVisible();
    await expect(
      board.getByText("Това е ориентир.", { exact: true }),
    ).toBeVisible();
    await expect(board.locator(".status-badge--inspection")).toBeVisible();
    await expect(page.locator("#contact-service")).toHaveValue("bathroom");
    await expect(page.locator("#contact-message")).toHaveValue(/от 1250 €/);
  });

  // spec: K4-4
  test("mobile shows the summary bar accordion collapsed by default", async ({
    page,
  }) => {
    await seedHandoff(page);
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/kontakti?from=calculator");
    const bar = page.locator(".calculator-summary-bar");
    const embedded = page.locator(".calculator-summary--embedded");
    const toggle = page.getByRole("button", {
      name: "Вижте детайлите",
      exact: true,
    });
    const boardLine = embedded.getByText("Баня до 15 м²", { exact: true });
    await expect(bar).toBeVisible();
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(
      bar.getByText("Ориентировъчна цена", { exact: true }),
    ).toBeVisible();
    await expect(boardLine).not.toBeVisible();
    await expectSummaryBarLayout(bar, toggle);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveText("Вижте детайлите");
    await expect(boardLine).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(boardLine).not.toBeVisible();
  });
});

test.describe("contacts desktop hand-off layout", () => {
  // spec: K4-4, K2-1
  test("desktop puts the form left and the board right, with no details block", async ({
    page,
  }) => {
    await seedHandoff(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/kontakti?from=calculator");
    const form = await page.locator(".contact-layout__form").boundingBox();
    const board = await page.locator(".contact-layout__board").boundingBox();
    if (form === null || board === null) {
      throw new Error("form or board has no box at 1280px on /kontakti");
    }
    expect(form.x + form.width).toBeLessThanOrEqual(board.x);
    await expect(page.locator(".contact-details")).toHaveCount(0);
    await expect(page.getByText("Директен контакт")).toHaveCount(0);
  });
});

test.describe("contacts calculator hand-off full flow", () => {
  // spec: K4-5
  test("bathroom final total matches embedded board after Hook click", async ({
    page,
  }) => {
    await clearCalculatorStorage(page);
    await finishBathroomGoldenS1(page);
    const finalTotal = await page
      .locator(".calculator-summary--final .calculator-summary__total-value")
      .first()
      .innerText();
    await page
      .getByRole("button", { name: "Изпратете запитване с тази калкулация" })
      .click();
    await expect(page).toHaveURL(/\/kontakti\?from=calculator$/);
    await expect(page.locator('[data-handoff-state="loaded"]')).toBeVisible();
    const board = page.locator(".calculator-summary--embedded");
    await expect(board.locator(".calculator-summary__total-value")).toHaveText(
      finalTotal.trim(),
    );
  });
});

test.describe("contacts hand-off dialog", () => {
  // spec: K4-1
  test("direct visit with a saved calculation asks; Show opens the board", async ({
    page,
  }) => {
    await seedHandoff(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/kontakti");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAccessibleName(
      "Желаете ли да довършите калкулацията, която направихте по-рано?",
    );
    await expect(
      dialog.getByText(
        "Желаете ли да довършите калкулацията, която направихте по-рано?",
      ),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Покажете я" }).click();
    await expect(page.locator(".calculator-summary--embedded")).toBeVisible();
    await expect(page.locator("#contact-message")).toHaveValue(/от 1250 €/);
  });

  // spec: K4-1
  test("Skip shows the plain page, keeps the payload and asks again on reload", async ({
    page,
  }) => {
    await seedHandoff(page);
    await page.goto("/kontakti");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Без нея" })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator(".calculator-summary--embedded")).toHaveCount(0);
    await expect(page.locator("#contact-message")).toHaveValue("");
    expect(
      await page.evaluate(() => window.localStorage.getItem("calc:handoff")),
    ).not.toBeNull();
    await page.reload();
    await expect(
      page.getByText(
        "Желаете ли да довършите калкулацията, която направихте по-рано?",
      ),
    ).toBeVisible();
  });

  // spec: K4-1
  test("the mark shows the board with no dialog", async ({ page }) => {
    await seedHandoff(page);
    await page.goto("/kontakti?from=calculator");
    await expect(page.locator(".calculator-summary--embedded")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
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
    await page.goto("/kontakti");
    const callButton = page
      .locator("main")
      .getByRole("button", { name: "Обадете се" })
      .first();
    await callButton.click();
    const bubble = page.locator("main").getByRole("status");
    await expect(bubble).toContainText("0894 235 435");
    await page.keyboard.press("Escape");
    await expect(bubble).not.toBeVisible();
    await callButton.click();
    await expect(bubble).toBeVisible();
    await page.locator("body").click({ position: { x: 8, y: 8 } });
    await expect(bubble).not.toBeVisible();
  });

  // spec: K2-6
  test("form call button is the masked pill and opens the full number", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/kontakti");
    const pill = page.locator(".contact-form__submit-row .contact-button");
    await expect(pill).toContainText("+359 89X XXX XXX");
    await pill.click();
    await expect(page.locator("main").getByRole("status")).toContainText(
      "0894 235 435",
    );
  });

  // spec: K2-4, K2-7
  test("coarse pointer renders a tel link", async ({ page }) => {
    await stubCoarsePointer(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/kontakti");
    const link = page
      .locator("main")
      .getByRole("link", { name: "Обадете се" })
      .first();
    await expect(link).toHaveAttribute("href", "tel:+359894235435");
  });
});

type Box = { x: number; y: number; width: number; height: number };

/** K2-6: pills under the submit button below 1024 px, beside it from there. */
async function expectPillPlacement(
  page: Page,
  input: { width: number; submit: Box; call: Box; quick: Box },
): Promise<void> {
  const { width, submit: submitBox, call: callBox, quick: quickBox } = input;
  const pillsRight = quickBox.x + quickBox.width;
  if (width < 1024) {
    expect(callBox.y).toBeGreaterThan(submitBox.y + submitBox.height - 1);
    expect(
      Math.abs(
        (callBox.x + pillsRight) / 2 - (submitBox.x + submitBox.width / 2),
      ),
    ).toBeLessThan(2);
  } else {
    const rowBox = await page
      .locator(".contact-form__submit-row")
      .boundingBox();
    if (rowBox === null) throw new Error("no submit row box on /kontakti");
    expect(callBox.y).toBeLessThan(submitBox.y + submitBox.height);
    expect(callBox.x).toBeGreaterThan(submitBox.x + submitBox.width);
    expect(
      Math.abs((submitBox.x + pillsRight) / 2 - (rowBox.x + rowBox.width / 2)),
    ).toBeLessThan(2);
  }
}

/** K2-6: the number bubble sits under the call pill, clear of the quick pill. */
async function expectBubbleClearOfQuickPill(
  page: Page,
  call: Locator,
  boxes: { call: Box; quick: Box },
): Promise<void> {
  const { call: callBox, quick: quickBox } = boxes;
  await call.click();
  const bubbleBox = await page.locator(".contact-button__bubble").boundingBox();
  if (bubbleBox === null) {
    throw new Error("bubble has no box after the call pill click");
  }
  const overlapsQuick =
    bubbleBox.x < quickBox.x + quickBox.width &&
    bubbleBox.x + bubbleBox.width > quickBox.x &&
    bubbleBox.y < quickBox.y + quickBox.height &&
    bubbleBox.y + bubbleBox.height > quickBox.y;
  expect(overlapsQuick).toBe(false);
  const callCenter = callBox.x + callBox.width / 2;
  expect(Math.abs(bubbleBox.x + bubbleBox.width / 2 - callCenter)).toBeLessThan(
    2,
  );
}

test.describe("contacts form pill row", () => {
  // WHY: same as the call button block, the pill needs the phone env (ADR-0019).
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_PHONE"],
    "needs NEXT_PUBLIC_CONTACT_PHONE in the next start shell (ADR-0019)",
  );

  // spec: K2-6
  for (const width of [390, 1280]) {
    test(`pills share a row, the call pill collapses when narrow, the row is placed by width and the bubble does not cover the quick pill at ${String(width)}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/kontakti");
      const call = page.locator(".contact-form__alt-row .contact-button");
      const quick = page.getByRole("link", {
        name: "Бърза калкулация",
      });
      const callBox = await call.boundingBox();
      const quickBox = await quick.boundingBox();
      if (callBox === null || quickBox === null) {
        throw new Error(`pills have no box at ${String(width)}px on /kontakti`);
      }
      expect(Math.abs(callBox.y - quickBox.y)).toBeLessThan(2);
      if (width < 400) {
        expect(callBox.width).toBeCloseTo(48, 0);
      } else {
        expect(callBox.width).toBeGreaterThan(150);
      }
      expect(quickBox.width).toBeGreaterThan(120);
      expect(quickBox.height).toBeLessThan(60);
      const submitBox = await page
        .locator(".contact-form__submit")
        .boundingBox();
      if (submitBox === null) throw new Error("no submit box on /kontakti");
      await expectPillPlacement(page, {
        width,
        submit: submitBox,
        call: callBox,
        quick: quickBox,
      });
      await expectBubbleClearOfQuickPill(page, call, {
        call: callBox,
        quick: quickBox,
      });
    });
  }
});

test.describe("contacts mail dialog", () => {
  // WHY: the mail flow needs the inquiry email in the next start shell (ADR-0039).
  test.skip(
    !process.env["NEXT_PUBLIC_CONTACT_EMAIL"],
    "needs NEXT_PUBLIC_CONTACT_EMAIL in the next start shell (ADR-0039)",
  );

  // spec: K3-1
  test("valid submit asks first; Cancel closes it, Open fills Gmail compose in a new tab", async ({
    page,
    context,
  }) => {
    await context.route("https://mail.google.com/**", (route) =>
      route.fulfill({ body: "gmail stub" }),
    );
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/kontakti");
    await page.locator("#contact-name").fill("Иван");
    await page.locator("#contact-phone").fill("0888123456");
    await page.locator("#contact-message").fill("Нова баня");
    await page.locator("#contact-consent").check();
    await page.getByRole("button", { name: "Изпратете запитване" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("Да отворим пощата Ви?")).toBeVisible();
    await expect(
      dialog.locator("strong", {
        hasText:
          "Сайтът не съхранява имейл адреси и не възнамерява да го прави.",
      }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Отказ" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("#contact-name")).toHaveValue("Иван");
    await page.getByRole("button", { name: "Изпратете запитване" }).click();
    const popupPromise = page.waitForEvent("popup", { timeout: 10_000 });
    await dialog.getByRole("button", { name: "Отворете пощата" }).click();
    const popup = await popupPromise;
    const url = new URL(popup.url());
    expect(url.hostname).toBe("mail.google.com");
    expect(url.searchParams.get("to")).toBe(
      process.env["NEXT_PUBLIC_CONTACT_EMAIL"],
    );
    expect(url.searchParams.get("su")).toBe("Запитване от сайта");
    expect(url.searchParams.get("body")).toBe(
      "Име: Иван\nТелефон: 0888123456\n\nНова баня",
    );
  });
});

test.describe("contacts remembered name and phone", () => {
  // spec: K6-3
  test("name and phone come back after a reload, nothing else is stored", async ({
    page,
  }) => {
    await page.goto("/kontakti");
    await page.locator("#contact-name").fill("Иван Петров");
    await page.locator("#contact-phone").fill("0888123456");
    await page.locator("#contact-email").fill("ivan@example.com");
    await page.reload();
    await expect(page.locator("#contact-name")).toHaveValue("Иван Петров");
    await expect(page.locator("#contact-phone")).toHaveValue("0888123456");
    await expect(page.locator("#contact-email")).toHaveValue("");
    const stored = await page.evaluate(() =>
      window.localStorage.getItem("contact:profile"),
    );
    expect(stored).not.toContain("ivan@example.com");
  });

  // spec: K6-3
  test("a malformed entry is ignored and removed without a crash", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("contact:profile", "{broken");
    });
    await page.goto("/kontakti");
    await expect(page.locator("#contact-name")).toHaveValue("");
    expect(
      await page.evaluate(() => window.localStorage.getItem("contact:profile")),
    ).toBeNull();
  });
});
