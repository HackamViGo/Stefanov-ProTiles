/**
 * @file inquiry field validation rules.
 */

import { describe, expect, it } from "vitest";
import {
  parseInquiryJson,
  processInquirySubmission,
} from "../../../src/logic/contacts/processInquiry";

const env = {
  ...process.env,
  INQUIRY_WEBHOOK_URL: "https://example.test/hook",
};

function validBody(overrides: Record<string, unknown> = {}) {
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

describe("processInquirySubmission validation", () => {
  it("returns not_configured when INQUIRY_WEBHOOK_URL is unset", () => {
    const payload = parseInquiryJson(validBody());
    const result = processInquirySubmission(payload, {
      ...process.env,
      INQUIRY_WEBHOOK_URL: "",
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.status).toBe(503);
    expect(result.message).toBe("not_configured");
  });

  it("accepts an empty message when consent and required fields are set", () => {
    const payload = parseInquiryJson(validBody({ message: "" }));
    const result = processInquirySubmission(payload, env);
    expect(result.ok).toBe(true);
  });

  it("requires consent when other fields are filled", () => {
    const payload = parseInquiryJson(validBody({ consent: false }));
    const result = processInquirySubmission(payload, env);
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.fieldErrors?.["consent"]).toBe("required");
    expect(result.fieldErrors?.["message"]).toBeUndefined();
  });
});
