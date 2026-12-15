/**
 * @file inquiry mail draft from the form values (K3-1).
 */

import { describe, expect, it } from "vitest";
import { buildInquiryMailDraft } from "@/contracts/contacts/inquiryMailDraft";
import { contactsJsonFixture } from "../../helpers/contactsFixtures";

const labels = contactsJsonFixture.form;

describe("buildInquiryMailDraft", () => {
  // spec: K3-1
  it("lists the filled fields and puts the message after a blank line", () => {
    const draft = buildInquiryMailDraft(
      {
        name: "Иван",
        phone: "0888",
        email: "i@x.bg",
        serviceLabel: "Баня",
        location: "Варна",
        message: "Баня до 15 м²: от 1250 €\nОриентировъчна цена: от 1250 €",
      },
      labels,
      "Запитване от сайта",
    );
    expect(draft.subject).toBe("Запитване от сайта");
    expect(draft.body).toBe(
      [
        "Име: Иван",
        "Телефон: 0888",
        "Имейл: i@x.bg",
        "Вид работа: Баня",
        "Локация (град / квартал): Варна",
        "",
        "Баня до 15 м²: от 1250 €",
        "Ориентировъчна цена: от 1250 €",
      ].join("\n"),
    );
  });

  // spec: K3-1
  it("leaves out empty optional fields and an empty message", () => {
    const draft = buildInquiryMailDraft(
      {
        name: "Иван",
        phone: "0888",
        email: "",
        serviceLabel: "",
        location: "",
        message: "",
      },
      labels,
      "S",
    );
    expect(draft.body).toBe("Име: Иван\nТелефон: 0888");
  });
});
