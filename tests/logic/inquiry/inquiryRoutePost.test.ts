/**
 * @file inquiry API POST door wiring.
 */

import { describe, expect, it, vi } from "vitest";
import { POST } from "../../../src/app/api/inquiry/route";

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
    message: "Hello",
    consent: true,
    companyWebsite: "",
    ...overrides,
  };
}

function stubWebhookFetch(): void {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 200 })),
  );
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
    const request = new Request("http://localhost/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ message: "invalid_body" });
  });

  it("returns 400 invalid_body when parseInquiryJson throws", async () => {
    const request = new Request("http://localhost/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(null),
    });
    const response = await POST(request);
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ message: "invalid_body" });
  });

  it("returns 400 validation_failed with fieldErrors", async () => {
    vi.stubEnv("INQUIRY_WEBHOOK_URL", env.INQUIRY_WEBHOOK_URL);
    stubWebhookFetch();
    try {
      const request = new Request("http://localhost/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validBody({ name: "", consent: false })),
      });
      const response = await POST(request);
      expect(response.status).toBe(400);
      const json = (await response.json()) as {
        message: string;
        fieldErrors: Record<string, string>;
      };
      expect(json.message).toBe("validation_failed");
      expect(json.fieldErrors["name"]).toBe("required");
      expect(json.fieldErrors["consent"]).toBe("required");
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });

  it("returns 200 accepted for a valid body when webhook is configured", async () => {
    vi.stubEnv("INQUIRY_WEBHOOK_URL", env.INQUIRY_WEBHOOK_URL);
    stubWebhookFetch();
    try {
      const request = new Request("http://localhost/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validBody()),
      });
      const response = await POST(request);
      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ message: "accepted" });
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });

  it("returns 503 not_configured when webhook env is blank", async () => {
    vi.stubEnv("INQUIRY_WEBHOOK_URL", "   ");
    try {
      const request = new Request("http://localhost/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validBody()),
      });
      const response = await POST(request);
      expect(response.status).toBe(503);
      await expect(response.json()).resolves.toEqual({
        message: "not_configured",
      });
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
