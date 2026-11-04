/**
 * @file UI-LOGIC-DATA.md — validates and accepts inquiry submissions.
 */

import type { InquiryPayload, InquiryProcessResult } from "./inquiryTypes";

function jsonString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Validates and accepts an inquiry when outbound delivery is configured.
 *
 * @param payload - Parsed inquiry fields.
 * @param env - Process environment.
 * @returns Success or validation / configuration response.
 */
export function processInquirySubmission(
  payload: InquiryPayload,
  env: NodeJS.ProcessEnv = process.env,
): InquiryProcessResult {
  const fieldErrors: Record<string, string> = {};
  if (payload.companyWebsite.trim() !== "") {
    return { ok: true, message: "accepted" };
  }
  if (payload.name.trim() === "") fieldErrors["name"] = "required";
  if (payload.phone.trim() === "") fieldErrors["phone"] = "required";
  if (payload.email.trim() === "") fieldErrors["email"] = "required";
  if (payload.location.trim() === "") fieldErrors["location"] = "required";
  if (payload.message.trim() === "") fieldErrors["message"] = "required";
  if (!payload.consent) fieldErrors["consent"] = "required";
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      message: "validation_failed",
      fieldErrors,
    };
  }

  const webhook = env["INQUIRY_WEBHOOK_URL"]?.trim();
  if (!webhook) {
    return { ok: false, status: 503, message: "not_configured" };
  }

  return { ok: true, message: "accepted" };
}

/**
 * Parses JSON inquiry body from the API door.
 *
 * @param body - Request JSON object.
 * @returns Normalized inquiry payload.
 * @throws {Error} When the body is not a JSON object.
 */
export function parseInquiryJson(body: unknown): InquiryPayload {
  if (typeof body !== "object" || body === null) {
    throw new Error("Invalid inquiry body");
  }
  const value = body as Record<string, unknown>;
  return {
    name: jsonString(value["name"]),
    phone: jsonString(value["phone"]),
    email: jsonString(value["email"]),
    serviceCategory: jsonString(value["serviceCategory"]),
    location: jsonString(value["location"]),
    message: jsonString(value["message"]),
    consent: value["consent"] === true,
    companyWebsite: jsonString(value["companyWebsite"]),
  };
}
