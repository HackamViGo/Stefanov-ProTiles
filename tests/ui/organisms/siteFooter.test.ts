/**
 * @file SiteFooter static markup: theme menu in the footer (C13-4).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "@/ui/components/organisms/site/SiteFooter";

describe("SiteFooter", () => {
  // spec: C13-4
  it("renders the theme menu in the copy cell after the year", () => {
    const html = renderToStaticMarkup(
      createElement(SiteFooter, {
        brandLockup: {
          nameLine: "Бранд",
          tagline: "Слоган",
          ariaPrefix: "Лого",
        },
        sentence: "Изречение",
        links: [{ href: "/", label: "Начало" }],
        year: "2026",
        navLabel: "Навигация",
        theme: {
          menuLabel: "Тема",
          choiceLabel: "Избор на тема",
          options: [
            { id: "light", label: "Светла" },
            { id: "dark", label: "Тъмна" },
            { id: "system", label: "Системна" },
          ],
        },
      }),
    );
    expect(html).toContain('class="theme-menu footer__theme"');
    expect(html).toContain('aria-label="Тема"');
    expect(html.indexOf("2026")).toBeLessThan(html.indexOf("footer__theme"));
  });
});
