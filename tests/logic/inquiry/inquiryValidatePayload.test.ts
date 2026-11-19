/**
 * @file applyInquiryFieldValidation branches.
 */

import { describe, expect, it } from "vitest";
import { applyInquiryFieldValidation } from "../../../src/logic/contacts/inquiryValidatePayload";
import type { InquiryPayload } from "../../../src/logic/contacts/inquiryTypes";
import { INQUIRY_FIELD_LIMITS } from "../../../src/logic/contacts/inquiryFieldRules";

function basePayload(overrides: Partial<InquiryPayload> = {}): InquiryPayload {
  return {
    name: "Test",
    phone: "0888000000",
    email: "a@example.com",
    serviceCategory: "bathroom",
    location: "Varna",
    message: "",
    consent: true,
    companyWebsite: "",
    ...overrides,
  };
}

describe("applyInquiryFieldValidation", () => {
  it("flags partial calculator handoff when only branch is sent", () => {
    const fieldErrors: Record<string, string> = {};
    applyInquiryFieldValidation(
      basePayload({ calculatorBranch: "bathroom" }),
      fieldErrors,
    );
    expect(fieldErrors["calculatorAnswersJson"]).toBe("required");
  });

  it("flags partial calculator handoff when only answers JSON is sent", () => {
    const fieldErrors: Record<string, string> = {};
    applyInquiryFieldValidation(
      basePayload({ calculatorAnswersJson: "{}" }),
      fieldErrors,
    );
    expect(fieldErrors["calculatorBranch"]).toBe("required");
  });

  it("flags serviceCategory mismatch with calculator branch", () => {
    const fieldErrors: Record<string, string> = {};
    applyInquiryFieldValidation(
      basePayload({
        serviceCategory: "interior",
        calculatorBranch: "bathroom",
        calculatorAnswersJson: "{}",
      }),
      fieldErrors,
    );
    expect(fieldErrors["serviceCategory"]).toBe("mismatch");
  });

  it("flags calculatorClientTotal when over limit", () => {
    const fieldErrors: Record<string, string> = {};
    const long = "x".repeat(INQUIRY_FIELD_LIMITS.calculatorClientTotal + 1);
    applyInquiryFieldValidation(
      basePayload({
        calculatorBranch: "bathroom",
        calculatorAnswersJson: "{}",
        calculatorClientTotal: long,
      }),
      fieldErrors,
    );
    expect(fieldErrors["calculatorClientTotal"]).toBe("too_long");
  });
});
