/**
 * @file inquiry API POST door wiring.
 */

import { describe, expect, it, vi } from "vitest";
import { POST } from "../../../src/app/api/inquiry/route";
import {
  INQUIRY_TEST_WEBHOOK_URL,
  inquiryValidBody,
} from "./inquiryTestFixtures";

const env = {
  ...process.env,
  INQUIRY_WEBHOOK_URL: INQUIRY_TEST_WEBHOOK_URL,
};

function validBody(overrides: Record<string, unknown> = {}) {
  return inquiryValidBody({ message: "Hello", ...overrides });
}

function stubWebhookFetch(): void {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 200 })),
  );
}

function inquiryJsonRequest(body: BodyInit): Request {
  return new Request("http://localhost/api/inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

async function postInquiryJson(body: BodyInit): Promise<Response> {
  return POST(inquiryJsonRequest(body));
}

async function withWebhookConfigured<T>(run: () => Promise<T>): Promise<T> {
  vi.stubEnv("INQUIRY_WEBHOOK_URL", env.INQUIRY_WEBHOOK_URL);
  stubWebhookFetch();
  try {
    return await run();
  } finally {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  }
}

describe("inquiry POST", () => {
  it("returns 415 invalid_content_type when Content-Type is not JSON", async () => {
    const request = new Request("http://localhost/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: "{}",
    });
    const response = await POST(request);
    expect(response.status).toBe(415);
    await expect(response.json()).resolves.toEqual({
      message: "invalid_content_type",
    });
  });

  it("returns 400 invalid_body when JSON parsing fails", async () => {
    const response = await postInquiryJson("{");
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ message: "invalid_body" });
  });

  it("returns 400 invalid_body when parseInquiryJson throws", async () => {
    const response = await postInquiryJson(JSON.stringify(null));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ message: "invalid_body" });
  });

  it("returns 400 validation_failed with fieldErrors", async () => {
    await withWebhookConfigured(async () => {
      const response = await postInquiryJson(
        JSON.stringify(validBody({ name: "", consent: false })),
      );
      expect(response.status).toBe(400);
      const json = (await response.json()) as {
        message: string;
        fieldErrors: Record<string, string>;
      };
      expect(json.message).toBe("validation_failed");
      expect(json.fieldErrors["name"]).toBe("required");
      expect(json.fieldErrors["consent"]).toBe("required");
    });
  });

  it("returns 200 accepted for a valid body when webhook is configured", async () => {
    await withWebhookConfigured(async () => {
      const response = await postInquiryJson(JSON.stringify(validBody()));
      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ message: "accepted" });
    });
  });

  it("returns 502 delivery_failed when webhook responds with error", async () => {
    await withWebhookConfigured(async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response(null, { status: 500 })),
      );
      const response = await postInquiryJson(JSON.stringify(validBody()));
      expect(response.status).toBe(502);
      await expect(response.json()).resolves.toEqual({
        message: "delivery_failed",
      });
    });
  });

  it("returns 504 delivery_timeout when webhook times out", async () => {
    await withWebhookConfigured(async () => {
      const abortError = new Error("The operation was aborted");
      abortError.name = "AbortError";
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));
      const response = await postInquiryJson(JSON.stringify(validBody()));
      expect(response.status).toBe(504);
      await expect(response.json()).resolves.toEqual({
        message: "delivery_timeout",
      });
    });
  });

  it("returns 503 not_configured when webhook env is blank", async () => {
    vi.stubEnv("INQUIRY_WEBHOOK_URL", "   ");
    try {
      const response = await postInquiryJson(JSON.stringify(validBody()));
      expect(response.status).toBe(503);
      await expect(response.json()).resolves.toEqual({
        message: "not_configured",
      });
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
