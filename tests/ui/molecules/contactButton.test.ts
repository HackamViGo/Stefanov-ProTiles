/**
 * @file ContactButton static markup (K2-4, K2-5, C9.3-5).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ContactButton } from "@/ui/components/molecules/ContactButton";

describe("ContactButton", () => {
  // spec: C9.3-5
  it("renders nothing for call kind without a phone value", () => {
    const html = renderToStaticMarkup(
      createElement(ContactButton, {
        kind: "call",
        label: "Обадете се",
      }),
    );
    expect(html).toBe("");
  });

  // spec: K2-4
  it("renders desktop call control without a tel href", () => {
    const html = renderToStaticMarkup(
      createElement(ContactButton, {
        kind: "call",
        label: "Обадете се",
        phone: "0894235435",
      }),
    );
    expect(html).toContain("contact-button");
    expect(html).toContain("Обадете се");
    expect(html).not.toContain('href="tel:');
  });

  // spec: K2-5
  it("renders desktop mail action with Gmail compose", () => {
    const html = renderToStaticMarkup(
      createElement(ContactButton, {
        kind: "mail",
        label: "Пишете ни",
        email: "owner@example.com",
      }),
    );
    expect(html).toContain("Пишете ни");
    expect(html).toContain("mail.google.com");
    expect(html).toContain("owner%40example.com");
  });
});

describe("ContactButton header variants", () => {
  // spec: K2-4
  it("renders the icon-only call as a labelled button on a fine pointer", () => {
    const html = renderToStaticMarkup(
      createElement(ContactButton, {
        kind: "call",
        label: "Обадете се",
        phone: "0894235435",
        iconOnly: true,
        className: "header-call",
      }),
    );
    expect(html).not.toContain("href=");
    expect(html).toContain("<button");
    expect(html).toContain('aria-label="Обадете се"');
    expect(html).toContain("contact-button--icon");
    expect(html).toContain('aria-expanded="false"');
    expect(html.replace('aria-label="Обадете се"', "")).not.toContain(
      "Обадете се",
    );
  });

  // spec: C13-2
  it("adds the class name to the outer call element", () => {
    const html = renderToStaticMarkup(
      createElement(ContactButton, {
        kind: "call",
        label: "+359 89X XXX XXX",
        phone: "0894235435",
        className: "header-call",
      }),
    );
    expect(html).toContain("header-call");
    expect(html).toContain("+359 89X XXX XXX");
    expect(html).not.toContain('href="tel:');
  });

  // spec: C13-2
  it("names the pill with the action and keeps the number in a label span", () => {
    const html = renderToStaticMarkup(
      createElement(ContactButton, {
        kind: "call",
        label: "+359 89X XXX XXX",
        phone: "0894235435",
        accessibleLabel: "Обадете се, +359 89X XXX XXX",
      }),
    );
    expect(html).toContain('aria-label="Обадете се, +359 89X XXX XXX"');
    expect(html).toContain(
      '<span class="contact-button__label">+359 89X XXX XXX</span>',
    );
  });
});

describe("ContactButton on a coarse pointer", () => {
  // spec: K2-4
  it("renders the icon-only call as a tel link", async () => {
    vi.resetModules();
    vi.doMock("@/ui/hooks/shared/useCoarsePointer", () => ({
      useCoarsePointer: () => true,
    }));
    const { ContactButton: Coarse } =
      await import("@/ui/components/molecules/ContactButton");
    const html = renderToStaticMarkup(
      createElement(Coarse, {
        kind: "call",
        label: "Обадете се",
        phone: "0894235435",
        iconOnly: true,
      }),
    );
    vi.doUnmock("@/ui/hooks/shared/useCoarsePointer");
    expect(html).toContain('href="tel:+359894235435"');
    expect(html).toContain('aria-label="Обадете се"');
    expect(html).toContain("contact-button--icon");
  });
});
