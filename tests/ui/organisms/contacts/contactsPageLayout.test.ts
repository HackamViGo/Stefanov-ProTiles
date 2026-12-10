/**
 * @file ContactsPageLayout organism (K2-1, K4-4).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactsPageLayout } from "@/ui/components/organisms/contacts/ContactsPageLayout";

describe("ContactsPageLayout", () => {
  // spec: K2-1
  it("renders only the form, with no details block, when there is no hand-off", () => {
    const html = renderToStaticMarkup(
      createElement(ContactsPageLayout, { form: "FORM" }),
    );
    expect(html).toContain("contact-layout--form-only");
    expect(html).toContain("FORM");
    expect(html).not.toContain("contact-details");
    expect(html).not.toContain("contact-layout__details");
    expect(html).not.toContain("contact-layout__board");
  });

  // spec: K4-4
  it("puts the board before the form in DOM order with a hand-off", () => {
    const html = renderToStaticMarkup(
      createElement(ContactsPageLayout, {
        form: "FORM",
        handoffBoard: "BOARD",
      }),
    );
    expect(html).toContain("contact-layout--handoff");
    expect(html).not.toContain("contact-details");
    expect(html).not.toContain("contact-layout__details");
    expect(html.indexOf("FORM")).toBeGreaterThan(-1);
    expect(html.indexOf("FORM")).toBeGreaterThan(html.indexOf("BOARD"));
  });
});
