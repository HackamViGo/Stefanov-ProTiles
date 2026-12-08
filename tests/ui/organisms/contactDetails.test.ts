/**
 * @file ContactDetails organism (K2-1).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactDetails } from "@/ui/components/organisms/contacts/ContactDetails";

describe("ContactDetails", () => {
  // spec: K2-1
  it("shows formatted phone, buttons, and service area when channels exist", () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetails, {
        phone: "0894235435",
        email: null,
        title: "Директен контакт",
        phoneLabel: "Телефон",
        emailLabel: "Имейл",
        callButtonLabel: "Обадете се",
        mailButtonLabel: "Пишете ни",
        serviceAreaLine: "Облицовки във Варна и на 20 км около града.",
      }),
    );
    expect(html).toContain("0894 235 435");
    expect(html).toContain("Обадете се");
    expect(html).toContain("20 км");
    expect(html).not.toContain("mailto:");
  });

  // spec: C9.3-5
  it("renders nothing when phone and email are unset", () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetails, {
        phone: null,
        email: null,
        title: "Директен контакт",
        phoneLabel: "Телефон",
        emailLabel: "Имейл",
        callButtonLabel: "Обадете се",
        mailButtonLabel: "Пишете ни",
        serviceAreaLine: "Облицовки във Варна и на 20 км около града.",
      }),
    );
    expect(html).toBe("");
  });

  // spec: K2-1
  it("omits phone line when phone is null", () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetails, {
        phone: null,
        email: "owner@example.com",
        title: "Директен контакт",
        phoneLabel: "Телефон",
        emailLabel: "Имейл",
        callButtonLabel: "Обадете се",
        mailButtonLabel: "Пишете ни",
        serviceAreaLine: "Облицовки във Варна и на 20 км около града.",
      }),
    );
    expect(html).not.toContain("0894 235 435");
    expect(html).toContain("owner@example.com");
    expect(html).toContain("Пишете ни");
  });
});
