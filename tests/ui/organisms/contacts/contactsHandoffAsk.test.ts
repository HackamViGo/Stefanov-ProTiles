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
  it("renders the body as the dialog label, no title, and both answers", () => {
    const html = renderToStaticMarkup(
      createElement(ContactsHandoffAsk, {
        open: true,
        copy: contactsJsonFixture.handoffAsk,
        onShow: () => undefined,
        onSkip: () => undefined,
      }),
    );
    expect(html).not.toContain("Да покажем ли запазената калкулация?");
    expect(html).not.toContain("<h2");
    const labelledBy = /aria-labelledby="([^"]+)"/.exec(html)?.[1];
    if (labelledBy === undefined)
      throw new Error("dialog has no aria-labelledby");
    expect(html).toContain(`id="${labelledBy}"`);
    expect(html).toMatch(
      /<p id="[^"]+" class="calculator-prompt__body calculator-prompt__body--lead">Желаете ли/,
    );
    expect(html).toContain(
      "Желаете ли да довършите калкулацията, която направихте по-рано?",
    );
    expect(html).not.toContain("Пазим я 30 дни.");
    expect(html).toMatch(
      /<\/div><p class="calculator-prompt__note">За Ваше удобство запазваме/,
    );
    expect(html).toContain(
      "За Ваше удобство запазваме последната Ви калкулация за срок от 30 дни. Тя се съхранява единствено във Вашия браузър, а не на наши сървъри. Информацията достига до нас само ако изпратите запитване по имейл или ни се обадите по телефона.",
    );
    expect(html).toContain("Покажете я");
    expect(html).toContain("Без нея");
  });
});
