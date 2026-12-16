/**
 * @file BranchPicker organism markup tests (static render).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { loadCalculatorHubPage } from "@/logic/calculator/loadCalculatorHubPage";
import { BranchPicker } from "@/ui/components/organisms/calculator/BranchPicker";
import { defaultPickerProps } from "../../../helpers/branchPickerFixture";

function renderPicker(props = defaultPickerProps()): string {
  return renderToStaticMarkup(createElement(BranchPicker, props));
}

describe("BranchPicker smoke", () => {
  // spec: C11-5
  it("renders hub category tiles without throwing", () => {
    const html = renderPicker();
    expect(html).toContain("calculator-picker");
    expect(html).toContain("calculator-category");
  });
});

describe("BranchPicker hub tiles", () => {
  // spec: C3-1
  it("shows four branch tiles and no calculator offer chrome", () => {
    const html = renderPicker();
    expect(
      html.match(/class="button button--secondary calculator-category/g)
        ?.length,
    ).toBe(4);
    expect(html).not.toContain("calculator-summary");
    expect(html).not.toContain("€");
  });

  // spec: C3-13
  it("renders site icons on hub tiles", () => {
    const html = renderPicker();
    expect(html).toContain("site-icon--calc-bathroom");
    expect(html).toContain("site-icon--calc-interior");
    expect(html).toContain("site-icon--calc-exterior");
    expect(html).toContain("site-icon--calc-stairs");
  });

  // spec: C3-14
  it("disables a hub tile and shows Скоро when available is false", () => {
    const hub = loadCalculatorHubPage();
    const html = renderPicker({
      ...defaultPickerProps(),
      page: {
        ...hub.page,
        categories: hub.page.categories.map((category) =>
          category.id === "interior"
            ? { ...category, available: false }
            : category,
        ),
      },
    });
    expect(html).toContain("calculator-category--disabled");
    expect(html).toContain(hub.page.soonBadgeBg);
  });

  // spec: C3-14
  it("enables interior, exterior and staircase tiles when hub JSON marks them available", () => {
    const hub = loadCalculatorHubPage();
    const html = renderPicker();
    const availableIds = hub.page.categories
      .filter((category) => category.available !== false)
      .map((category) => category.id);
    expect(availableIds).toEqual([
      "bathroom",
      "interior",
      "exterior",
      "staircase",
    ]);
    expect(html).not.toContain("calculator-category--disabled");
    expect(html).not.toContain(hub.page.soonBadgeBg);
  });
});

describe("BranchPicker resume", () => {
  // spec: C4.3-6
  it("omits resume badges before client progress is applied", () => {
    const hub = loadCalculatorHubPage();
    const html = renderPicker();
    expect(html).not.toContain(hub.page.resumeBadgeBg);
  });

  // spec: C4.4-2
  it("embeds resume DecisionDialog copy from calculator-page.json", () => {
    const hub = loadCalculatorHubPage();
    const html = renderPicker();
    expect(html).toContain("calculator-prompt");
    expect(html).toContain(hub.page.resumeTitleBg);
    expect(html).toContain(hub.page.resumeContinueBg);
    expect(html).toContain(hub.page.resumeRestartBg);
  });

  // spec: C3-12
  it("renders hub tiles in JSON order before the resume dialog shell", () => {
    const hub = loadCalculatorHubPage();
    const html = renderPicker();
    const tileTitles = [
      ...html.matchAll(
        /<button[^>]*calculator-category[^>]*>[\s\S]*?<h3 class="calculator-category__title">([^<]+)<\/h3>/g,
      ),
    ].map((match) => match[1]);
    expect(tileTitles).toEqual(
      hub.page.categories.map((category) => category.titleBg),
    );
    const promptIndex = html.indexOf("calculator-prompt");
    const lastTitle = hub.page.categories.at(-1)?.titleBg ?? "";
    expect(html.lastIndexOf(lastTitle)).toBeLessThan(promptIndex);
  });
});
