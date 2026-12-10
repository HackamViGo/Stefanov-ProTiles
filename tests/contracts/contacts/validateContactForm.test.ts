/**
 * @file contact form required-field validation (K2-3).
 */

import { describe, expect, it } from "vitest";
import { validateContactFormRequired } from "@/contracts/contacts/validateContactForm";

describe("validateContactFormRequired", () => {
  // spec: K2-3
  it("returns required codes for empty name, phone, and consent", () => {
    expect(
      validateContactFormRequired({
        name: "  ",
        phone: "",
        consent: false,
      }),
    ).toEqual({
      name: "required",
      phone: "required",
      consent: "required",
    });
  });

  // spec: K2-3
  it("returns no errors when required fields are filled", () => {
    expect(
      validateContactFormRequired({
        name: "Иван",
        phone: "0888123456",
        consent: true,
      }),
    ).toEqual({});
  });
});
