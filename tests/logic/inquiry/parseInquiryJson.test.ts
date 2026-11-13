/**
 * @file inquiry JSON body normalization and coercion.
 */

import { describe, expect, it } from "vitest";
import { parseInquiryJson } from "../../../src/logic/contacts/processInquiry";

describe("parseInquiryJson", () => {
  it("throws when the body is null or a primitive", () => {
    expect(() => parseInquiryJson(null)).toThrow(/Invalid inquiry body/);
    expect(() => parseInquiryJson("text")).toThrow(/Invalid inquiry body/);
  });

  it("throws when the body is an array", () => {
    expect(() => parseInquiryJson([])).toThrow(/Invalid inquiry body/);
  });

  it("coerces missing and non-string fields to empty strings", () => {
    const payload = parseInquiryJson({
      name: 42,
      phone: undefined,
      email: null,
      location: false,
    });
    expect(payload.name).toBe("");
    expect(payload.phone).toBe("");
    expect(payload.email).toBe("");
    expect(payload.location).toBe("");
    expect(payload.message).toBe("");
    expect(payload.serviceCategory).toBe("");
    expect(payload.companyWebsite).toBe("");
  });

  it("accepts consent only when value is strict true", () => {
    expect(parseInquiryJson({ consent: true }).consent).toBe(true);
    expect(parseInquiryJson({ consent: "true" }).consent).toBe(false);
    expect(parseInquiryJson({ consent: 1 }).consent).toBe(false);
  });

  it("omits calculator fields when values are empty or non-string", () => {
    const without = parseInquiryJson({});
    expect(without.calculatorBranch).toBeUndefined();
    expect(without.calculatorAnswersJson).toBeUndefined();
    expect(without.calculatorClientTotal).toBeUndefined();

    const withCalc = parseInquiryJson({
      calculatorBranch: "bathroom",
      calculatorAnswersJson: "{}",
      calculatorClientTotal: "от 1 €",
    });
    expect(withCalc.calculatorBranch).toBe("bathroom");
    expect(withCalc.calculatorAnswersJson).toBe("{}");
    expect(withCalc.calculatorClientTotal).toBe("от 1 €");

    const ignored = parseInquiryJson({
      calculatorBranch: 1,
      calculatorAnswersJson: { not: "string" },
    });
    expect(ignored.calculatorBranch).toBeUndefined();
    expect(ignored.calculatorAnswersJson).toBeUndefined();
  });
});
