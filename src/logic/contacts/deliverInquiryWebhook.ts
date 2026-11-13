/**
 * @file POST inquiry payloads to the owner-configured webhook.
 */

import type { InquiryPayload } from "./inquiryTypes";

const DELIVERY_TIMEOUT_MS = 10_000;

/** Outcome of posting an inquiry to the configured webhook. */
export type InquiryWebhookDeliveryResult =
  | { ok: true }
  | {
      ok: false;
      status: 502 | 504;
      message: "delivery_failed" | "delivery_timeout";
    };

/**
 * Ensures the configured webhook URL is safe to call from the server.
 *
 * @param url - Value of `INQUIRY_WEBHOOK_URL`.
 * @throws {Error} When the URL is not an https endpoint.
 */
export function assertHttpsWebhookUrl(url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("INQUIRY_WEBHOOK_URL must be a valid URL");
  }
  if (parsed.protocol !== "https:") {
    throw new Error("INQUIRY_WEBHOOK_URL must use https");
  }
}

function buildWebhookBody(payload: InquiryPayload): Record<string, unknown> {
  const body: Record<string, unknown> = {
    name: payload.name,
    phone: payload.phone,
    email: payload.email,
    serviceCategory: payload.serviceCategory,
    location: payload.location,
    message: payload.message,
    consent: payload.consent,
  };
  if (payload.calculatorBranch !== undefined) {
    body["calculatorBranch"] = payload.calculatorBranch;
  }
  if (payload.calculatorAnswersJson !== undefined) {
    body["calculatorAnswersJson"] = payload.calculatorAnswersJson;
  }
  if (payload.calculatorClientTotal !== undefined) {
    body["calculatorClientTotal"] = payload.calculatorClientTotal;
  }
  return body;
}

/**
 * Sends the inquiry JSON to the webhook without logging the URL or PII.
 *
 * @param webhookUrl - Trimmed `INQUIRY_WEBHOOK_URL`.
 * @param payload - Validated inquiry fields.
 * @param fetchImpl - Injectable fetch for tests.
 * @returns Delivery outcome for the API door.
 */
export async function deliverInquiryToWebhook(
  webhookUrl: string,
  payload: InquiryPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<InquiryWebhookDeliveryResult> {
  assertHttpsWebhookUrl(webhookUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, DELIVERY_TIMEOUT_MS);
  try {
    const response = await fetchImpl(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildWebhookBody(payload)),
      signal: controller.signal,
    });
    if (!response.ok) {
      return { ok: false, status: 502, message: "delivery_failed" };
    }
    return { ok: true };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      return { ok: false, status: 504, message: "delivery_timeout" };
    }
    return { ok: false, status: 502, message: "delivery_failed" };
  } finally {
    clearTimeout(timer);
  }
}
