/**
 * @file inquiry field validation rules.
 */

import { describe, expect, it } from "vitest";
import { stubInquiryWebhookFetch } from "./inquiryTestFetch";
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
  it("returns not_configured when INQUIRY_WEBHOOK_URL is unset", async () => {
    const payload = parseInquiryJson(validBody());
    const result = await processInquirySubmission(payload, {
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

  it("returns not_configured when INQUIRY_WEBHOOK_URL is undefined", async () => {
    const payload = parseInquiryJson(validBody());
    const envCopy = { ...process.env };
    delete envCopy.INQUIRY_WEBHOOK_URL;
    const result = await processInquirySubmission(payload, envCopy);
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.status).toBe(503);
    expect(result.message).toBe("not_configured");
  });

  it("returns not_configured when INQUIRY_WEBHOOK_URL is whitespace only", async () => {
    const payload = parseInquiryJson(validBody());
    const result = await processInquirySubmission(payload, {
      ...process.env,
      INQUIRY_WEBHOOK_URL: "   ",
    });
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.status).toBe(503);
    expect(result.message).toBe("not_configured");
  });

  it("accepts honeypot submissions without validating other fields", async () => {
    const payload = parseInquiryJson(
      validBody({
        companyWebsite: "https://bot.example",
        name: "",
        consent: false,
      }),
    );
    const result = await processInquirySubmission(payload, {
      ...process.env,
      INQUIRY_WEBHOOK_URL: "",
    });
    expect(result).toEqual({ ok: true, message: "accepted" });
  });

  it("accepts an empty message when consent and required fields are set", async () => {
    const payload = parseInquiryJson(validBody({ message: "" }));
    const result = await processInquirySubmission(
      payload,
      env,
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(true);
  });

  it("requires consent when other fields are filled", async () => {
    const payload = parseInquiryJson(validBody({ consent: false }));
    const result = await processInquirySubmission(
      payload,
      env,
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.fieldErrors?.["consent"]).toBe("required");
    expect(result.fieldErrors?.["message"]).toBeUndefined();
  });

  it.each([
    ["name", { name: "" }],
    ["phone", { phone: "" }],
    ["email", { email: "" }],
    ["location", { location: "" }],
  ] as const)("requires %s", async (_field, overrides) => {
    const payload = parseInquiryJson(validBody(overrides));
    const result = await processInquirySubmission(
      payload,
      env,
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.message).toBe("validation_failed");
    expect(result.status).toBe(400);
    expect(result.fieldErrors?.[_field]).toBe("required");
  });

  it("aggregates multiple validation failures", async () => {
    const payload = parseInquiryJson(
      validBody({ name: "", phone: "", consent: false }),
    );
    const result = await processInquirySubmission(
      payload,
      env,
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(
      ["consent", "name", "phone"].sort(),
    );
  });
});
