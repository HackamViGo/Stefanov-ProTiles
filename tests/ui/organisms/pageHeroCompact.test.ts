/**
 * @file PageHero compact prop seam test.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PageHero } from "@/ui/components/organisms/shared/PageHero";

describe("PageHero compact", () => {
  // spec: C3-7
  it("renders title only with compact modifier and hides eyebrow and lead", () => {
    const html = renderToStaticMarkup(
      createElement(PageHero, {
        title: "Branch title",
        eyebrow: "Eyebrow must not show",
        compact: true,
        children: "Lead copy must not show",
      }),
    );
    expect(html).toContain("page-hero--compact");
    expect(html).toContain("Branch title");
    expect(html).not.toContain("Lead copy must not show");
    expect(html).not.toContain("Eyebrow must not show");
  });
});
