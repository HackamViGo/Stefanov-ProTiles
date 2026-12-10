/**
 * @file hand-off prefill must not erase visitor input (K4-2).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactFormFields } from "@/ui/components/organisms/contacts/ContactForm";
import { shouldApplyHandoffPrefillValue } from "@/ui/hooks/contacts/useContactFormHandoffPrefill";
import { contactsJsonFixture } from "../../helpers/contactsFixtures";

const noop = (): void => undefined;

describe("contact form hand-off prefill", () => {
  // spec: K4-2
  it("does not apply hand-off over a touched message", () => {
    expect(shouldApplyHandoffPrefillValue(true, "Моето", "hand-off")).toBe(
      false,
    );
    expect(shouldApplyHandoffPrefillValue(false, "", "hand-off")).toBe(true);
    expect(shouldApplyHandoffPrefillValue(false, "  ", "hand-off")).toBe(true);
  });

  // spec: K4-2
  it("renders prefilled values for an untouched controlled message field", () => {
    const html = renderToStaticMarkup(
      createElement(ContactFormFields, {
        serviceCategories: contactsJsonFixture.serviceCategories,
        labels: contactsJsonFixture.form,
        fieldErrors: {},
        message: "Ориентировъчна цена: от 1250 €",
        service: "bathroom",
        onMessageChange: noop,
        onServiceChange: noop,
      }),
    );
    expect(html).toContain("Ориентировъчна цена: от 1250 €");
    expect(html).toContain('value="bathroom"');
  });
});
