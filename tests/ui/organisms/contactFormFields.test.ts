/**
 * @file ContactFormFields markup (K2-2).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactFormFields } from "@/ui/components/organisms/contacts/ContactForm";
import { contactsJsonFixture } from "../../helpers/contactsFixtures";

describe("ContactFormFields", () => {
  // spec: K2-2
  it("renders required and optional fields with spec names", () => {
    const labels = contactsJsonFixture.form;
    const html = renderToStaticMarkup(
      createElement(ContactFormFields, {
        serviceCategories: contactsJsonFixture.serviceCategories,
        labels,
        fieldErrors: {},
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
});
