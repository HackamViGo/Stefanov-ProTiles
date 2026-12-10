/**
 * @file ContactFormFields markup (K2-2).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactFormFields } from "@/ui/components/organisms/contacts/ContactForm";
import { contactsJsonFixture } from "../../helpers/contactsFixtures";

const noop = (): void => undefined;

describe("ContactFormFields", () => {
  // spec: K2-2
  it("renders required and optional fields with spec names", () => {
    const labels = contactsJsonFixture.form;
    const html = renderToStaticMarkup(
      createElement(ContactFormFields, {
        serviceCategories: contactsJsonFixture.serviceCategories,
        labels,
        fieldErrors: {},
        message: "",
        service: "",
        onMessageChange: noop,
        onServiceChange: noop,
      }),
    );
    expect(html).toContain('name="name"');
    expect(html).toContain('name="phone"');
    expect(html).toContain('name="email"');
    expect(html).toContain('name="serviceCategory"');
    expect(html).toContain('name="location"');
    expect(html).toContain('name="message"');
    expect(html).toContain('name="consent"');
    expect(html).toContain('type="checkbox"');
    expect(html).toContain(labels.messageLabel);
  });

  // spec: K4-2
  it("renders controlled hand-off values on the message field and service select", () => {
    const labels = contactsJsonFixture.form;
    const html = renderToStaticMarkup(
      createElement(ContactFormFields, {
        serviceCategories: contactsJsonFixture.serviceCategories,
        labels,
        fieldErrors: {},
        message: "Ориентировъчна цена: от 1250 €",
        service: "bathroom",
        serviceHintBg: "Избрано от калкулатора",
        onMessageChange: noop,
        onServiceChange: noop,
      }),
    );
    expect(html).toContain("Ориентировъчна цена: от 1250 €");
    expect(html).toContain('value="bathroom"');
    expect(html).toContain("Избрано от калкулатора");
  });
});
