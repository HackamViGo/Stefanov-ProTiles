/**
 * @file outbound inquiry webhook delivery.
 */

import { describe, expect, it, vi } from "vitest";
import {
  assertHttpsWebhookUrl,
  deliverInquiryToWebhook,
} from "../../../src/logic/contacts/deliverInquiryWebhook";
import type { InquiryPayload } from "../../../src/logic/contacts/inquiryTypes";

const payload: InquiryPayload = {
  name: "Test",
  phone: "0888000000",
  email: "a@example.com",
  serviceCategory: "bathroom",
  location: "Varna",
  message: "Hi",
  consent: true,
  companyWebsite: "",
};

describe("deliverInquiryToWebhook", () => {
  it("requires https webhook URLs", () => {
    expect(() => {
      assertHttpsWebhookUrl("http://example.test/hook");
    }).toThrow(/https/);
  });

  it("returns ok when the webhook accepts the payload", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }));
    const result = await deliverInquiryToWebhook(
      "https://example.test/hook",
      payload,
      fetchImpl,
    );
    expect(result.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("returns delivery_timeout when fetch aborts", async () => {
    const abortError = new Error("The operation was aborted");
    abortError.name = "AbortError";
    const fetchImpl = vi.fn().mockRejectedValue(abortError);
    const result = await deliverInquiryToWebhook(
      "https://example.test/hook",
      payload,
      fetchImpl,
    );
    expect(result).toEqual({
      ok: false,
      status: 504,
      message: "delivery_timeout",
    });
  });

  it("returns delivery_failed on network errors", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("network down"));
    const result = await deliverInquiryToWebhook(
      "https://example.test/hook",
      payload,
      fetchImpl,
    );
    expect(result).toEqual({
      ok: false,
      status: 502,
      message: "delivery_failed",
    });
  });

  it("returns delivery_failed when the webhook responds with an error", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 500 }));
    const result = await deliverInquiryToWebhook(
      "https://example.test/hook",
      payload,
      fetchImpl,
    );
    expect(result).toEqual({
      ok: false,
      status: 502,
      message: "delivery_failed",
    });
  });
});
