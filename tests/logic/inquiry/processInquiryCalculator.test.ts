/**
 * @file inquiry O11 recompute on calculator payloads.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { recomputeEstimate } from "../../../src/logic/calculator/recomputeEstimate";
import {
  parseInquiryJson,
  processInquirySubmission,
} from "../../../src/logic/contacts/processInquiry";
import { stubInquiryWebhookFetch } from "./inquiryTestFetch";

describe("processInquirySubmission calculator recompute", () => {
  it("appends trusted total and replaces tampered client total in payload", async () => {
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
    const result = await processInquirySubmission(
      payload,
      {
        ...process.env,
        INQUIRY_WEBHOOK_URL: "https://example.test/hook",
      },
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(true);
    expect(payload.message).toContain("[Калкулатор · bathroom");
    expect(payload.message).toContain("2026-rev4");
    expect(payload.message).toContain("Доверена сума:");
    expect(payload.message).toContain("Клиентска сума (отхвърлена)");
    expect(payload.calculatorClientTotal).toMatch(/1250/);
  });

  it("appends trusted total without rejected line when client total matches", async () => {
    const answers = {
      ...emptyFlowAnswers(),
      selected: { developedBand: ["bandSmall"] },
    };
    const trustedLabel =
      recomputeEstimate({
        branchId: "bathroom",
        answers,
      }).totalLabelBg ?? "";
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
      calculatorAnswersJson: JSON.stringify(answers),
      calculatorClientTotal: trustedLabel,
    };
    const payload = parseInquiryJson(body);
    const result = await processInquirySubmission(
      payload,
      {
        ...process.env,
        INQUIRY_WEBHOOK_URL: "https://example.test/hook",
      },
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(true);
    expect(payload.message).toContain("Доверена сума:");
    expect(payload.message).not.toContain("отхвърлена");
    expect(payload.calculatorClientTotal).toBe(trustedLabel);
  });

  it("rejects invalid calculator branch ids", async () => {
    const body = {
      name: "Test",
      phone: "0888000000",
      email: "a@example.com",
      serviceCategory: "bathroom",
      location: "Sofia",
      message: "Plain",
      consent: true,
      companyWebsite: "",
      calculatorBranch: "not-a-branch",
      calculatorAnswersJson: "{}",
    };
    const payload = parseInquiryJson(body);
    const result = await processInquirySubmission(
      payload,
      {
        ...process.env,
        INQUIRY_WEBHOOK_URL: "https://example.test/hook",
      },
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.fieldErrors?.["calculatorBranch"]).toBe("invalid");
  });

  it("skips calculator append when answers JSON is invalid", async () => {
    const body = {
      name: "Test",
      phone: "0888000000",
      email: "a@example.com",
      serviceCategory: "bathroom",
      location: "Sofia",
      message: "Plain",
      consent: true,
      companyWebsite: "",
      calculatorBranch: "bathroom",
      calculatorAnswersJson: "{not-json",
    };
    const payload = parseInquiryJson(body);
    const before = payload.message;
    const result = await processInquirySubmission(
      payload,
      {
        ...process.env,
        INQUIRY_WEBHOOK_URL: "https://example.test/hook",
      },
      stubInquiryWebhookFetch(),
    );
    expect(result.ok).toBe(true);
    expect(payload.message).toBe(before);
  });
});
