/**
 * @file inquiry O11 recompute on calculator payloads.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import {
  parseInquiryJson,
  processInquirySubmission,
} from "../../../src/logic/contacts/processInquiry";

describe("processInquirySubmission calculator recompute", () => {
  it("appends trusted total and replaces tampered client total in payload", () => {
    const body = {
      name: "Test",
      phone: "0888000000",
      email: "a@example.com",
      serviceCategory: "bathroom",
      location: "Sofia",
      message: "Need bathroom",
      consent: true,
      companyWebsite: "",
      calculatorBranch: "bathroom",
      calculatorAnswersJson: JSON.stringify({
        ...emptyFlowAnswers(),
        selected: { developedBand: ["bandSmall"] },
      }),
      calculatorClientTotal: "от 9 999 €",
    };
    const payload = parseInquiryJson(body);
    const result = processInquirySubmission(payload, {
      ...process.env,
      INQUIRY_WEBHOOK_URL: "https://example.test/hook",
    });
    expect(result.ok).toBe(true);
    expect(payload.message).toContain("[Калкулатор · bathroom");
    expect(payload.message).toContain("Доверена сума:");
    expect(payload.calculatorClientTotal).toMatch(/1250/);
  });
});
