/**
 * @file hand-off dialog copy and answers (K4-1).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactsHandoffAsk } from "@/ui/components/organisms/contacts/ContactsHandoffAsk";
import { contactsJsonFixture } from "../../../helpers/contactsFixtures";

describe("ContactsHandoffAsk", () => {
  // spec: K4-1
  it("renders the title, body and both answers from the copy", () => {
    const html = renderToStaticMarkup(
      createElement(ContactsHandoffAsk, {
        open: true,
        copy: contactsJsonFixture.handoffAsk,
        onShow: () => undefined,
        onSkip: () => undefined,
      }),
    );
    expect(html).toContain("Да покажем ли запазената калкулация?");
    expect(html).toContain("Имате запазена калкулация. Пазим я 30 дни.");
    expect(html).toContain("Покажете я");
    expect(html).toContain("Без нея");
  });
});
