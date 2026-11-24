/**
 * @file browser conformance and calculator-to-contacts money path.
 */

import { expect, test, type Page } from "@playwright/test";

const INQUIRY_LABEL = "Изпрати запитване с тази калкулация";
const CALL_LABEL = "Обади се";
const FINAL_HEADING = "Вашата ориентировъчна оферта";

type Viewport = { width: number; height: number };

const viewports: Viewport[] = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
}

async function expectSquareChecks(page: Page): Promise<void> {
  const radii = await page
    .locator(".calculator-option__check")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const style = window.getComputedStyle(element);
        return Number.parseFloat(style.borderTopLeftRadius);
      }),
    );
  expect(radii.length).toBeGreaterThan(0);
  expect(new Set(radii).size).toBe(1);
  expect(radii.every((radius) => radius < 10)).toBe(true);
}

function hasConfiguredCallAction(): boolean {
  const phone = process.env["NEXT_PUBLIC_CONTACT_PHONE"]?.trim() ?? "";
  return phone.replace(/\D/g, "").length >= 8;
}

async function expectFinalSummaryInFirstViewport(page: Page): Promise<void> {
  const total = page.locator(".calculator-offer__total-value");
  const disclaimer = page.locator(".calculator-offer__disclaimer");
  const inquiry = page.getByRole("button", { name: INQUIRY_LABEL });
  await expect(total).toBeVisible();
  await expect
    .poll(async () => {
      const box = await total.boundingBox();
      return box?.y ?? -1;
    })
    .toBeGreaterThanOrEqual(96);
  await expect(total).toBeInViewport({ ratio: 1 });
  await expect(disclaimer).toBeInViewport({ ratio: 1 });
  await expect(inquiry).toBeInViewport({ ratio: 1 });
}

async function expectContactsHandoffLayout(
  page: Page,
  viewport: Viewport,
): Promise<void> {
  const offer = await page.locator(".inquiry-offer").boundingBox();
  const form = await page.locator(".inquiry-form").boundingBox();
  expect(offer).not.toBeNull();
  expect(form).not.toBeNull();
  if (offer === null || form === null) {
    return;
  }
  if (viewport.width < 960) {
    expect(Math.abs(offer.x - form.x)).toBeLessThanOrEqual(1);
    expect(offer.y + offer.height).toBeLessThanOrEqual(form.y + 1);
  } else {
    expect(offer.x).toBeGreaterThan(form.x + form.width - 1);
  }
}

async function expectFinalGroupLayout(
  page: Page,
  viewport: Viewport,
): Promise<void> {
  const accordions = page.locator(
    ".calculator-offer--final details.calculator-offer__group",
  );
  if (viewport.width < 1024) {
    expect(await accordions.count()).toBeGreaterThan(0);
    for (const accordion of await accordions.all()) {
      await expect(accordion).toHaveJSProperty("open", false);
    }
  } else {
    await expect(accordions).toHaveCount(0);
    await expect(
      page.locator(".calculator-offer--final .calculator-offer__group-title"),
    ).toBeVisible();
  }
}

async function expectFinalActions(page: Page): Promise<void> {
  const actions = page.locator(".calculator-offer__actions--final");
  const inquiry = actions.getByRole("button", { name: INQUIRY_LABEL });
  await expect(inquiry).toBeVisible();
  await expect(inquiry).toHaveClass(/button--primary/);
  await expect(inquiry).toHaveAttribute("data-cta", "primary");

  const call = actions.getByRole("button", { name: CALL_LABEL });
  if (hasConfiguredCallAction()) {
    await expect(call).toBeVisible();
    await expect(call).toHaveClass(/button--secondary/);
    await expect(actions.getByRole("button").nth(0)).toHaveText(INQUIRY_LABEL);
    await expect(actions.getByRole("button").nth(1)).toHaveText(CALL_LABEL);
  } else {
    await expect(call).toHaveCount(0);
  }

  await expect(page.getByRole("button", { name: "WhatsApp" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Viber" })).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Прикачи снимки (в чат)" }),
  ).toHaveCount(0);
  await expect(
    actions.getByRole("button", { name: "Нова калкулация" }),
  ).toHaveCount(0);
}

async function openBathroomFinal(page: Page): Promise<void> {
  await page.goto("/calculator?category=bathroom");
  await expect(
    page.getByRole("heading", { name: /разгърнатата площ/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Малка/ }).click();
  await expect(
    page.getByRole("heading", { name: /Има ли къртене/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Продължи" }).click();
  await expect(
    page.getByRole("heading", { name: /Какъв формат/ }),
  ).toBeVisible();
  await page.getByRole("radio", { name: /Стандартен формат/ }).click();
  await page.getByRole("button", { name: "Продължи" }).click();
  await expect(
    page.getByRole("heading", { name: "Допълнителни детайли" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Продължи" }).click();
  await expect(
    page.getByRole("heading", { name: FINAL_HEADING }),
  ).toBeVisible();
}

async function openInteriorFinal(page: Page): Promise<void> {
  await page.goto("/calculator?category=interior");
  await expect(
    page.getByRole("heading", { name: "Кое помещение?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Кухня" }).click();
  await expect(
    page.getByRole("heading", { name: /тип и формат/ }),
  ).toBeVisible();
  await expectSquareChecks(page);
  const firstFormat = page.getByRole("radio", { name: /Гранитогрес/ });
  const format = page.getByRole("radio", { name: /60×120/ });
  await expect(format).toHaveAttribute("aria-checked", "false");
  await firstFormat.focus();
  await page.keyboard.press("ArrowRight");
  await expect(format).toBeFocused();
  await expect(format).toHaveAttribute("aria-checked", "true");
  await firstFormat.click();
  await expect(format).toHaveAttribute("aria-checked", "false");
  await format.click();
  await page.locator('[data-calculator-qty-wrap="formatT04"] input').fill("10");
  await expect(format).toHaveAttribute("aria-checked", "true");
  await expectSquareChecks(page);
  await format.click();
  await expect(format).toHaveAttribute("aria-checked", "true");
  await page.getByRole("radio", { name: /Право полагане/ }).click();
  await page.getByRole("button", { name: "Продължи" }).click();
  await expect(
    page.getByRole("heading", { name: "Подготовка и къртене" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Грундиране" }).click();
  await expectSquareChecks(page);
  await page.getByRole("button", { name: "Продължи" }).click();
  await expect(
    page.getByRole("heading", { name: /Хидроизолация, детайли/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Продължи" }).click();
  await expect(
    page.getByRole("heading", { name: FINAL_HEADING }),
  ).toBeVisible();
}

for (const branch of ["bathroom", "interior"] as const) {
  for (const viewport of viewports) {
    test(`${branch} conforms at ${String(viewport.width)}x${String(viewport.height)}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/calculator?category=${branch}`);
      await expect(page.locator(".calculator-step")).toBeVisible();
      await expectSquareChecks(page);
      await expectNoHorizontalOverflow(page);

      if (branch === "bathroom") {
        await openBathroomFinal(page);
      } else {
        await openInteriorFinal(page);
      }

      await expectFinalSummaryInFirstViewport(page);
      await expectFinalGroupLayout(page, viewport);
      await expectFinalActions(page);
      await expectNoHorizontalOverflow(page);
    });
  }
}

test("Interior unknown area skips nudges and reaches the final Offer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/calculator?category=interior");
  await page.getByRole("button", { name: "Кухня" }).click();
  await expect(
    page.getByRole("heading", { name: /тип и формат/ }),
  ).toBeVisible();
  await expectSquareChecks(page);
  const format = page.getByRole("radio", { name: /60×120/ });
  await format.click();
  await page.locator('[data-calculator-qty-wrap="formatT04"] input').fill("10");
  await expect(page.locator(".calculator-offer__total-value")).toHaveText(
    "от 350 €",
  );
  await page.getByRole("button", { name: "Не знам площта" }).click();
  await expect(page.locator(".calculator-escape--selected")).toBeVisible();
  await expect(format).toHaveAttribute("aria-checked", "false");
  await expectSquareChecks(page);
  await page.getByRole("button", { name: "Продължи" }).click();
  await expect(
    page.getByRole("heading", { name: FINAL_HEADING }),
  ).toBeVisible();
  await expect(
    page.getByText("Приоритетен преглед: Благодарим ви, че отделихте време"),
  ).toBeVisible();
  await expect(page.locator(".calculator-offer__total-value")).toHaveCount(0);
});

test("calculator Offer carries the trusted total to Contacts", async ({
  page,
}) => {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await openBathroomFinal(page);
    const calculatorTotal = await page
      .locator(".calculator-offer__total-value")
      .textContent();
    expect(calculatorTotal).toBe("от 1250 €");

    await page.getByRole("button", { name: INQUIRY_LABEL }).click();
    await page.waitForURL(/\/contacts\?/);
    const attached = page.locator("[data-inquiry-handoff-attached='true']");
    await expect(attached).toBeVisible();
    await expectContactsHandoffLayout(page, viewport);
    await expect(attached).toHaveAttribute(
      "data-inquiry-handoff-badge",
      "Калкулацията е прикачена",
    );
    await expect(page.getByText("Калкулацията е прикачена")).toBeVisible();
    await expect(page.locator(".inquiry-offer__total-value")).toHaveText(
      calculatorTotal ?? "",
    );
    await expect(page.locator("input[name='calculatorBranch']")).toHaveValue(
      "bathroom",
    );
    await expect(
      page.locator("input[name='calculatorAnswersJson']"),
    ).not.toHaveValue("");
    await expect(
      page.locator("input[name='calculatorClientTotal']"),
    ).toHaveValue(calculatorTotal ?? "");
  }
});
