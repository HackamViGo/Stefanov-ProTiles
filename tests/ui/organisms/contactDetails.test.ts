/**
 * @file ContactDetails organism (K2-1).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactDetails } from "@/ui/components/organisms/contacts/ContactDetails";

const detailsBase = {
  title: "Директен контакт",
  emailLabel: "Имейл",
  callButtonLabel: "Обадете се",
  mailButtonLabel: "Пишете ни",
  serviceAreaLine: "Облицовки във Варна и на 20 км около града.",
} as const;

describe("ContactDetails", () => {
  // spec: K2-1
  it("shows call button and service area without visible phone label or formatted number", () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetails, {
        ...detailsBase,
        phone: "0894235435",
        email: null,
      }),
    );
    expect(html).not.toContain("0894 235 435");
    expect(html).not.toMatch(
      /<span class="contact-details__label">Телефон<\/span>/,
    );
    expect(html).not.toMatch(
      /<span class="contact-details__value">\s*0894 235 435\s*<\/span>/,
    );
    expect(html).toContain("Обадете се");
    expect(html).toContain("20 км");
    expect(html).not.toContain("mailto:");
  });

  // spec: C9.3-5
  it("renders nothing when phone and email are unset", () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetails, {
        ...detailsBase,
        phone: null,
        email: null,
      }),
    );
    expect(html).toBe("");
  });

  // spec: K2-1
  it("omits phone line when phone is null", () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetails, {
        ...detailsBase,
        phone: null,
        email: "owner@example.com",
      }),
    );
    expect(html).not.toContain("0894 235 435");
    expect(html).not.toMatch(
      /<span class="contact-details__label">Телефон<\/span>/,
    );
    expect(html).toContain("owner@example.com");
    expect(html).toContain("Пишете ни");
  });
});
