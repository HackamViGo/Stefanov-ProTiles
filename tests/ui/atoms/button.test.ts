/**
 * @file Button atom markup (C2-6).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "@/ui/components/atoms/Button";

describe("Button", () => {
  it("forwards aria-expanded on button controls", () => {
    const html = renderToStaticMarkup(
      createElement(Button, {
        variant: "secondary",
        "aria-expanded": true,
        children: "Toggle",
      }),
    );
    expect(html).toContain('aria-expanded="true"');
  });

  it("renders external links with target and rel", () => {
    const html = renderToStaticMarkup(
      createElement(Button, {
        href: "https://mail.google.com/mail/",
        variant: "secondary",
        target: "_blank",
        rel: "noopener noreferrer",
        children: "Mail",
      }),
    );
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
