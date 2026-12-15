/**
 * @file PageHero viewport-driven band (SPEC C3-7).
 */

import type { ComponentProps } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, expectTypeOf, it } from "vitest";

import { PageHero } from "@/ui/components/organisms/shared/PageHero";

describe("PageHero viewport", () => {
  // spec: C3-7
  // eslint-disable-next-line vitest/expect-expect -- WHY: expectTypeOf is the assertion; ESLint counts it only when vitest typecheck is enabled
  it("exposes no compact mode prop on the public component", () => {
    expectTypeOf<ComponentProps<typeof PageHero>>().not.toHaveProperty(
      "compact",
    );
  });

  // spec: C3-7
  it("renders one page-hero band with eyebrow and lead in the markup", () => {
    const html = renderToStaticMarkup(
      createElement(PageHero, {
        title: "Branch title",
        eyebrow: "Eyebrow stays in the DOM",
        children: "Lead copy stays in the DOM",
      }),
    );
    expect(html).toContain('class="page-hero"');
    expect(html).not.toContain("page-hero--compact");
    expect(html).toContain('class="eyebrow"');
    expect(html).toContain("Eyebrow stays in the DOM");
    expect(html).toContain("Lead copy stays in the DOM");
  });

  // spec: C3-7
  it("renders the brand line as em inside the h1 before the title", () => {
    const html = renderToStaticMarkup(
      createElement(PageHero, { title: "Branch title", brand: "Brand" }),
    );
    expect(html).toMatch(/<h1[^>]*>.*<em>Brand<\/em>.*Branch title.*<\/h1>/);
  });

  // spec: C3-7
  it("renders no em when brand is absent", () => {
    const html = renderToStaticMarkup(
      createElement(PageHero, { title: "Branch title" }),
    );
    expect(html).not.toContain("<em>");
    expect(html).not.toContain("section-heading__brand");
  });
});
