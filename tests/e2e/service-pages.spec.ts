/** @file the four service pages on phone and desktop. */

// design: service-pages — docs/superpowers/specs/2026-12-14-service-pages-design.md
// WHY: the phone checks need NEXT_PUBLIC_CONTACT_PHONE in the build and the
// test shell (ADR-0019), as in contacts-smoke.spec.ts.

import { readFileSync } from "node:fs";

import { expect, test, type Locator, type Page } from "@playwright/test";

import {
  buildTelHrefFromPhone,
  formatDisplayPhone,
  formatMaskedPhone,
} from "../../src/contracts/contacts/contactChannels";
import { servicePath } from "../../src/contracts/site/siteRoutes";
import { attachConsoleErrorCollector } from "./attachConsoleErrorCollector";

const PHONE_SIZE = { width: 390, height: 844 };
const DESKTOP_SIZE = { width: 1280, height: 900 };
const TALL_SIZE = { width: 1920, height: 1080 };
const NARROW_SIZE = { width: 320, height: 720 };
const SLUGS = ["bathroom", "interior", "exterior", "stairs"] as const;
const phone = process.env["NEXT_PUBLIC_CONTACT_PHONE"]?.trim() ?? "";
const hasPhone = phone !== "";
const NO_PHONE = "needs NEXT_PUBLIC_CONTACT_PHONE (ADR-0019)";

type ServiceCopy = {
  sections: { title: string }[];
  cta: { heading: string; body: string; calculatorHref: string };
};

function copyOf(slug: (typeof SLUGS)[number]): ServiceCopy {
  return JSON.parse(
    readFileSync(`content/services/${slug}.json`, "utf8"),
  ) as ServiceCopy;
}

type Box = { x: number; y: number; width: number; height: number };

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error(`no box for ${locator.toString()}`);
  }
  return box;
}

/** Each part starts below the end of the one before it, and is also later in the DOM. */
async function expectStacked(parts: Locator[]): Promise<void> {
  let previousBottom = 0;
  let previous: Locator | undefined;
  for (const part of parts) {
    const box = await boxOf(part);
    expect(box.y, part.toString()).toBeGreaterThanOrEqual(previousBottom - 1);
    if (previous !== undefined) {
      const handle = await part.elementHandle();
      const follows = await previous.evaluate(
        (before, after) =>
          Boolean(
            before.compareDocumentPosition(after as Node) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          ),
        handle,
      );
      expect(follows, `DOM order of ${part.toString()}`).toBe(true);
    }
    previous = part;
    previousBottom = box.y + box.height;
  }
}

function parts(page: Page, slug: (typeof SLUGS)[number]) {
  const copy = copyOf(slug);
  const ending = page.locator(".service-detail__ending");
  const actions = ending.locator(".service-detail__ending-actions");
  return {
    copy,
    intro: page.locator(".service-detail__block--intro"),
    heading: (index: number): Locator => {
      const section = copy.sections[index];
      if (section === undefined) {
        throw new Error(`${slug} has no section ${String(index)}`);
      }
      return page
        .locator(".service-detail__bands")
        .getByRole("heading", { level: 2, name: section.title, exact: true });
    },
    section: (index: number): Locator =>
      page.locator(".service-detail__bands .service-detail__block").nth(index),
    reveal: page.locator(".service-detail__reveal"),
    question: ending.getByText(copy.cta.heading, { exact: true }),
    actions,
    calculator: actions.getByRole("link", { name: "Към Калкулатора" }),
    inspection: actions.getByRole("link", { name: "Заявете оглед" }),
    call: actions.locator(".service-detail__ending-call:visible"),
    body: ending.getByText(copy.cta.body, { exact: true }),
  };
}

async function open(
  page: Page,
  slug: (typeof SLUGS)[number],
  size: { width: number; height: number },
): Promise<void> {
  await page.setViewportSize(size);
  const path = servicePath(slug);
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

/** Scrolls so the element's top edge sits at the bottom edge of the screen. */
async function scrollToScreenBottom(locator: Locator): Promise<void> {
  await locator.evaluate((element) => {
    window.scrollTo({
      top:
        element.getBoundingClientRect().top +
        window.scrollY -
        window.innerHeight,
      behavior: "instant",
    });
  });
}

async function expectNoSidewaysScroll(
  page: Page,
  width: number,
): Promise<void> {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(width);
}

for (const slug of SLUGS) {
  test(`${slug} never scrolls sideways at 320px`, async ({ page }) => {
    await open(page, slug, NARROW_SIZE);
    await expectNoSidewaysScroll(page, NARROW_SIZE.width);
    const { actions, question } = parts(page, slug);
    await question.scrollIntoViewIfNeeded();
    await expectNoSidewaysScroll(page, NARROW_SIZE.width);
    for (const item of [
      question,
      ...(await actions.locator(".button:visible").all()),
    ]) {
      const box = await boxOf(item);
      expect(box.x, item.toString()).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, item.toString()).toBeLessThanOrEqual(
        NARROW_SIZE.width,
      );
    }
  });

  for (const size of [PHONE_SIZE, DESKTOP_SIZE]) {
    const at = `${slug} at ${String(size.width)}px`;

    test(`${at} ends with the three actions`, async ({ page }) => {
      const consoleErrors = attachConsoleErrorCollector(page);
      await open(page, slug, size);
      const p = parts(page, slug);
      await expect(p.calculator).toHaveAttribute(
        "href",
        p.copy.cta.calculatorHref,
      );
      await expect(p.inspection).toHaveAttribute("href", "/kontakti");
      await expectStacked([p.question, p.actions, p.body]);
      await expectStacked([p.question, p.calculator, p.body]);

      const question = await boxOf(p.question);
      const actions = await boxOf(p.actions);
      expect(Math.abs(actions.width - question.width)).toBeLessThanOrEqual(1);

      const calculator = await boxOf(p.calculator);
      const inspection = await boxOf(p.inspection);
      if (size === PHONE_SIZE) {
        await expectStacked([p.calculator, p.inspection]);
        expect(Math.abs(calculator.width - actions.width)).toBeLessThanOrEqual(
          1,
        );
      } else {
        expect(inspection.y).toBeCloseTo(calculator.y, 0);
        expect(inspection.x).toBeGreaterThan(calculator.x + calculator.width);
        expect(inspection.width).toBeCloseTo(calculator.width, 0);
        expect(inspection.height).toBeCloseTo(calculator.height, 0);
      }

      // A label that wraps makes its button taller than one line of text.
      expect(calculator.height, "calculator label").toBeLessThan(50);
      expect(inspection.height, "inspection label").toBeLessThan(50);

      expect(consoleErrors).toEqual([]);
    });

    test(`${at} has the call button beside inspection, same size`, async ({
      page,
    }) => {
      test.skip(!hasPhone, NO_PHONE);
      await open(page, slug, size);
      const p = parts(page, slug);
      await expect(p.call).toHaveCount(1);
      await expectStacked([p.question, p.call, p.body]);
      const inspection = await boxOf(p.inspection);
      const call = await boxOf(p.call);
      expect(call.y).toBeCloseTo(inspection.y, 0);
      expect(call.x).toBeGreaterThan(inspection.x + inspection.width);
      expect(call.width).toBeCloseTo(inspection.width, 0);
      expect(call.height).toBeCloseTo(inspection.height, 0);
    });

    test(`${at} never scrolls sideways`, async ({ page }) => {
      await open(page, slug, size);
      await expectNoSidewaysScroll(page, size.width);
      await parts(page, slug).body.scrollIntoViewIfNeeded();
      await expectNoSidewaysScroll(page, size.width);
    });
  }

  test(`${slug} carries no temporary note`, async ({ page }) => {
    await open(page, slug, DESKTOP_SIZE);
    const main = page.locator("main");
    await expect(main.getByText("Бутони за:")).toHaveCount(0);
    await expect(main.locator('a[href="/proekti"]')).toHaveCount(0);
    await expect(main.locator('a[href="/kontakti"]')).toHaveCount(1);
  });

  test(`${slug} ends its columns above the gold question`, async ({ page }) => {
    await open(page, slug, DESKTOP_SIZE);
    const p = parts(page, slug);
    const children = await page.locator(".service-detail__bands > *").all();
    expect(children.length).toBeGreaterThan(0);
    for (const child of children) {
      const box = await boxOf(child);
      const question = await boxOf(p.question);
      expect(box.y + box.height).toBeLessThanOrEqual(question.y);
    }
  });
}

test("the call button opens the dialer on a touch phone", async ({
  browser,
}) => {
  test.skip(!hasPhone, NO_PHONE);
  const context = await browser.newContext({
    viewport: PHONE_SIZE,
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto(servicePath("bathroom"));
  await expect(parts(page, "bathroom").call).toHaveAttribute(
    "href",
    buildTelHrefFromPhone(phone),
  );
  await context.close();
});

test("desktop call button shows the masked number of the header", async ({
  page,
}) => {
  test.skip(!hasPhone, NO_PHONE);
  await open(page, "bathroom", DESKTOP_SIZE);
  const { call } = parts(page, "bathroom");
  await expect(call).toContainText(formatMaskedPhone(phone));
  const label = call.locator(".contact-button__label");
  const fontSize = await label.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).fontSize),
  );
  // Clipped text makes the content wider than its box.
  for (const box of [label, call.getByRole("button")]) {
    const overflow = await box.evaluate(
      (element) => element.scrollWidth - element.clientWidth,
    );
    expect(overflow, "the number is not clipped").toBeLessThanOrEqual(0);
  }
  // Two lines of text would be at least twice the font size.
  expect((await boxOf(label)).height, "the number is on one line").toBeLessThan(
    2 * fontSize,
  );
  await call.getByRole("button").click();
  await expect(call.getByRole("status")).toContainText(
    formatDisplayPhone(phone),
  );
});

test("bathroom phone puts the whole slider between intro and first section", async ({
  page,
}) => {
  await open(page, "bathroom", PHONE_SIZE);
  const p = parts(page, "bathroom");
  const slider = page.locator('figure[data-kind="compare"]');
  await expectStacked([p.intro, slider, p.heading(0), p.heading(1)]);
  const box = await boxOf(slider);
  const images = slider.locator("img");
  await expect(images).toHaveCount(2);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    const natural = await image.evaluate(
      (element) =>
        (element as HTMLImageElement).naturalWidth /
        (element as HTMLImageElement).naturalHeight,
    );
    // Same shape as its frame, so nothing is cropped away.
    expect(Math.abs(natural - box.width / box.height)).toBeLessThan(0.01);
  }
});

const PALM_WALL_ALT =
  "Стена с плочки с принт на тропически листа и тукан, между стени от бял мрамор.";

test("bathroom phone order puts the palm wall after the waterproofing", async ({
  page,
}) => {
  await open(page, "bathroom", PHONE_SIZE);
  const p = parts(page, "bathroom");
  const slider = page.locator('figure[data-kind="compare"]');
  await expectStacked([
    p.intro,
    slider,
    p.section(0),
    p.section(1),
    interiorFigure(page, PALM_WALL_ALT),
    p.section(2),
    p.section(3),
  ]);
});

test("bathroom desktop: slider right of the first text, palm wall left of the rest", async ({
  page,
}) => {
  await open(page, "bathroom", DESKTOP_SIZE);
  const p = parts(page, "bathroom");
  const slider = await boxOf(page.locator('figure[data-kind="compare"]'));
  const photoLocator = interiorFigure(page, PALM_WALL_ALT);
  const photo = await boxOf(photoLocator);
  const bands = await boxOf(page.locator(".service-detail__bands"));
  const middle = bands.x + bands.width / 2;
  expect(slider.x).toBeGreaterThan(middle);
  expect(
    (await boxOf(p.section(1))).x + (await boxOf(p.section(1))).width,
  ).toBeLessThan(middle);
  expect(photo.x + photo.width).toBeLessThan(middle);
  expect((await boxOf(p.section(2))).x).toBeGreaterThan(middle);
  expect((await boxOf(p.section(3))).x).toBeGreaterThan(middle);
  expect(photo.y).toBeGreaterThanOrEqual(slider.y + slider.height);
  // Portrait crop of a landscape photo: a third of the removed width goes left.
  const image = photoLocator.locator("img");
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveCSS("object-fit", "cover");
  const position = await image.evaluate(
    (element) => getComputedStyle(element).objectPosition,
  );
  expect(Number.parseFloat(position)).toBeCloseTo(33.3, 1);
  const shown = await boxOf(image);
  expect(shown.height).toBeGreaterThan(shown.width);
});

const INTERIOR_ALTS = {
  one: "Положени плочки на пода с тъмна орнаментна рамка до прозорец.",
  two: "Интериор с положени плочки.",
  three: "Интериор – колона с черен мрамор и златни акценти.",
};

function interiorFigure(page: Page, alt: string): Locator {
  return page
    .locator("figure.service-detail__figure")
    .filter({ has: page.getByRole("img", { name: alt, exact: true }) });
}

test("interior phone order", async ({ page }) => {
  await open(page, "interior", PHONE_SIZE);
  const p = parts(page, "interior");
  await expectStacked([
    p.intro,
    p.section(0),
    p.section(1),
    interiorFigure(page, INTERIOR_ALTS.one),
    p.section(2),
    p.section(3),
    interiorFigure(page, INTERIOR_ALTS.three),
    p.section(4),
    p.section(5),
    interiorFigure(page, INTERIOR_ALTS.two),
    p.question,
  ]);
});

test("interior desktop layout", async ({ page }) => {
  await open(page, "interior", DESKTOP_SIZE);
  const p = parts(page, "interior");
  const one = await boxOf(interiorFigure(page, INTERIOR_ALTS.one));
  const two = await boxOf(interiorFigure(page, INTERIOR_ALTS.two));
  const three = await boxOf(interiorFigure(page, INTERIOR_ALTS.three));
  const bands = await boxOf(page.locator(".service-detail__bands"));
  const middle = bands.x + bands.width / 2;

  expect(one.x).toBeGreaterThan(middle);
  expect(three.x + three.width).toBeLessThan(middle);
  expect(two.x + two.width / 2).toBeCloseTo(middle, 0);
  expect(two.y).toBeGreaterThanOrEqual(one.y + one.height);
  expect(three.y).toBeGreaterThanOrEqual(two.y + two.height);

  for (const [image, first, last, side] of [
    [one, 0, 2, "left"],
    [three, 3, 5, "right"],
  ] as const) {
    const top = await boxOf(p.section(first));
    const end = await boxOf(p.section(last));
    if (side === "left") {
      expect(top.x + top.width).toBeLessThan(middle);
    } else {
      expect(top.x).toBeGreaterThan(middle);
    }
    // The image is centred on its text vertically.
    const textCentre = (top.y + end.y + end.height) / 2;
    expect(
      Math.abs(image.y + image.height / 2 - textCentre),
    ).toBeLessThanOrEqual(2);
  }
});

const STONE_ALT =
  "Двор с пътека от естествен камък покрай къщата и мушкато в саксии.";

test("exterior phone order; the deck runs by itself", async ({ page }) => {
  await open(page, "exterior", PHONE_SIZE);
  const p = parts(page, "exterior");
  await expectStacked([
    p.intro,
    p.reveal,
    p.section(0),
    interiorFigure(page, STONE_ALT),
    p.section(1),
    p.section(2),
    p.question,
  ]);
  await expect(page.locator(".service-reveal__final")).toHaveCSS(
    "opacity",
    "1",
    { timeout: 15_000 },
  );
});

test("exterior desktop layout and finished deck", async ({ page }) => {
  await open(page, "exterior", DESKTOP_SIZE);
  const p = parts(page, "exterior");
  const deck = await boxOf(p.section(0));
  const reveal = await boxOf(p.reveal);
  const stone = await boxOf(interiorFigure(page, STONE_ALT));
  const stoneText = await boxOf(p.section(1));
  const rest = await boxOf(p.section(2));
  expect(reveal.x).toBeGreaterThan(deck.x + deck.width);
  expect(stoneText.x).toBeGreaterThan(stone.x + stone.width);
  expect(rest.x).toBeCloseTo(stoneText.x, 0);
  expect(stone.y).toBeGreaterThanOrEqual(deck.y + deck.height);

  const frame = await boxOf(page.locator(".service-reveal__frame"));
  expect(frame.width / frame.height).toBeCloseTo(3 / 4, 2);
  expect(frame.height).toBeLessThanOrEqual(DESKTOP_SIZE.height);

  const final = page.locator(".service-reveal__final");
  await expect(final).toHaveCSS("opacity", "0");
  await scrollToScreenBottom(p.heading(1));
  await expect(final).toHaveCSS("opacity", "1");
});

test("exterior tall desktop: deck finished before the stone, frame in view", async ({
  page,
}) => {
  await open(page, "exterior", TALL_SIZE);
  const stone = interiorFigure(page, STONE_ALT);
  const final = page.locator(".service-reveal__final");
  const frame = page.locator(".service-reveal__frame");
  await expect(final).toHaveCSS("opacity", "0");

  // The last scroll position before the stone photo enters the screen.
  await scrollToScreenBottom(stone);
  await expect(final).toHaveCSS("opacity", "1");
  const done = await boxOf(frame);
  expect(done.width / done.height).toBeCloseTo(3 / 4, 2);
  const header = await page
    .locator(".service-reveal__sticky")
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).top));
  expect(done.y).toBeGreaterThanOrEqual(header - 1);
  expect(done.y + done.height).toBeLessThanOrEqual(TALL_SIZE.height);

  // Scrolled on, the finished deck stays pinned under the header.
  await page.evaluate(
    (by) => {
      window.scrollBy({ top: by, behavior: "instant" });
    },
    done.y - header + 100,
  );
  expect((await boxOf(frame)).y).toBeCloseTo(header, 0);
});

test("stairs phone: animation before the text, two screens long", async ({
  page,
}) => {
  await open(page, "stairs", PHONE_SIZE);
  const p = parts(page, "stairs");
  // Visual order only: the DOM keeps the intro first for reading.
  const reveal = await boxOf(p.reveal);
  const intro = await boxOf(p.intro);
  expect(reveal.y + reveal.height).toBeLessThanOrEqual(intro.y);
  await expectStacked([p.intro, p.heading(0)]);
  const track = await boxOf(page.locator(".service-reveal__track"));
  expect(track.height).toBeCloseTo(2 * PHONE_SIZE.height, 0);
});

test("stairs desktop: bare on load, laid before the gold question", async ({
  page,
}) => {
  await open(page, "stairs", DESKTOP_SIZE);
  const p = parts(page, "stairs");
  for (const layer of await page
    .locator(".service-reveal__layer-motion")
    .all()) {
    await expect(layer).toHaveCSS("opacity", "0");
  }
  const frame = await boxOf(page.locator(".service-reveal__frame"));
  const question = await boxOf(p.question);
  expect(frame.y + frame.height).toBeLessThanOrEqual(question.y);
  await scrollToScreenBottom(p.question);
  await expect(page.locator(".service-reveal__final")).toHaveCSS(
    "opacity",
    "1",
  );
});

// spec: C15-1
test("the Bulgarian service path answers 200", async ({ page }) => {
  const response = await page.goto("/uslugi/banya");
  expect(response?.status()).toBe(200);
});

// spec: C15-1
// spec: C15-2
for (const oldPath of [
  "/services/bathroom",
  "/uslugi/bathroom",
  "/kalkulator/staircase",
  "/contacts",
]) {
  test(`${oldPath} answers 404`, async ({ page }) => {
    const response = await page.goto(oldPath);
    expect(response?.status(), oldPath).toBe(404);
  });
}

// spec: C15-1
test("the category query redirects to the Bulgarian branch path", async ({
  page,
}) => {
  await page.goto("/kalkulator?category=bathroom");
  // The redirect keeps the query, so compare the path only.
  expect(new URL(page.url()).pathname).toBe("/kalkulator/banya");
});
