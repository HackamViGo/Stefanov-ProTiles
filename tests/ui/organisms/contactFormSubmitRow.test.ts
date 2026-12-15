/**
 * @file ContactForm submit row call button placement (K2-6).
 */

import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactForm } from "@/ui/components/organisms/contacts/ContactForm";
import { contactsJsonFixture } from "../../helpers/contactsFixtures";

function renderContactFormMarkup(
  extra: Partial<ComponentProps<typeof ContactForm>> = {},
): string {
  return renderToStaticMarkup(
    createElement(ContactForm, {
      serviceCategories: contactsJsonFixture.serviceCategories,
      labels: contactsJsonFixture.form,
      mail: { email: null, copy: contactsJsonFixture.mailDialog },
      ...extra,
    }),
  );
}

function indexAfter(html: string, marker: string): number {
  const index = html.indexOf(marker);
  expect(index).toBeGreaterThanOrEqual(0);
  return index;
}

describe("ContactForm submit row", () => {
  // spec: K2-6
  it("renders submit before the call ContactButton when a public phone is set", () => {
    const labels = contactsJsonFixture.form;
    const callLabel = contactsJsonFixture.details.callButtonLabel;
    const html = renderContactFormMarkup({
      callChannel: { phone: "0894235435", label: callLabel },
    });
    const submitIndex = indexAfter(html, labels.submitLabel);
    const callButtonIndex = indexAfter(html, callLabel);
    expect(submitIndex).toBeLessThan(callButtonIndex);
  });

  // spec: K2-6
  it("renders the call button as the header pill with the masked number", () => {
    const html = renderContactFormMarkup({
      callChannel: { phone: "0894235435", label: "Обадете се" },
    });
    expect(html).toContain("contact-button--pill");
    expect(html).toContain(
      '<span class="contact-button__label">+359 89X XXX XXX</span>',
    );
    expect(html).toContain('aria-label="Обадете се, +359 89X XXX XXX"');
    expect(html).not.toContain("0894 235 435");
  });

  // spec: K2-6
  it("renders only the submit control when no public phone is set", () => {
    const labels = contactsJsonFixture.form;
    const callLabel = contactsJsonFixture.details.callButtonLabel;
    const html = renderContactFormMarkup({
      callChannel: null,
    });
    expect(html).toContain(labels.submitLabel);
    expect(html).not.toContain(callLabel);
  });

  // spec: K2-6
  it("renders the quick-calc pill after the call pill in the same row", () => {
    const html = renderContactFormMarkup({
      callChannel: { phone: "0894235435", label: "Обадете се" },
      quickEstimate: {
        href: "/calculator",
        label: "Направете бърза калкулация",
      },
    });
    const rowIndex = indexAfter(html, "contact-form__alt-row");
    const callIndex = indexAfter(html, "+359 89X XXX XXX");
    const quickIndex = indexAfter(html, "Направете бърза калкулация");
    expect(rowIndex).toBeLessThan(callIndex);
    expect(callIndex).toBeLessThan(quickIndex);
    expect(html).toMatch(
      /<a [^>]*href="\/calculator"[^>]*button--secondary[^>]*contact-button--pill|<a [^>]*contact-button--pill[^>]*href="\/calculator"/,
    );
    expect(html).not.toContain("button--text");
  });

  // spec: K2-6
  it("keeps the quick-calc pill when no public phone is set", () => {
    const html = renderContactFormMarkup({
      callChannel: null,
      quickEstimate: {
        href: "/calculator",
        label: "Направете бърза калкулация",
      },
    });
    expect(html).toContain("Направете бърза калкулация");
  });
});

describe("ContactForm mail dialog", () => {
  // spec: K3-1
  it("renders the mail permission dialog with the bold no-storage line", () => {
    const html = renderContactFormMarkup({});
    const copy = contactsJsonFixture.mailDialog;
    expect(html).toContain(copy.titleBg);
    expect(html).toContain(copy.confirmLabelBg);
    expect(html).toContain(copy.cancelLabelBg);
    expect(html).toContain(`<strong>${copy.strongNoteBg}</strong>`);
    expect(indexAfter(html, copy.cancelLabelBg)).toBeLessThan(
      indexAfter(html, copy.strongNoteBg),
    );
  });
});
