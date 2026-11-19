/**
 * @file validates and accepts inquiry submissions.
 */

import { isBranchId } from "../../contracts/calculator/branchIds";
import { parseFlowAnswers } from "../../contracts/calculator/parseFlowAnswers";
import type { InquiryPayload, InquiryProcessResult } from "./inquiryTypes";
import { applyInquiryFieldValidation } from "./inquiryValidatePayload";
import { recomputeEstimate } from "../calculator/recomputeEstimate";
import {
  formatInquiryCalculatorLine,
  loadInquiryCalculatorAppend,
} from "../calculator/loadInquiryCalculatorAppend";
import { deliverInquiryToWebhook } from "./deliverInquiryWebhook";
import { logInquiryServerEvent } from "./logInquiryServerEvent";

function jsonString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Validates and accepts an inquiry when outbound delivery is configured.
 *
 * @param payload - Parsed inquiry fields.
 * @param env - Process environment.
 * @param fetchImpl - Injectable fetch for tests.
 * @returns Success or validation / configuration response.
 */
export async function processInquirySubmission(
  payload: InquiryPayload,
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<InquiryProcessResult> {
  const fieldErrors: Record<string, string> = {};
  if (payload.companyWebsite.trim() !== "") {
    return { ok: true, message: "accepted" };
  }
  if (!payload.consent) fieldErrors["consent"] = "required";
  applyInquiryFieldValidation(payload, fieldErrors);
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      message: "validation_failed",
      fieldErrors,
    };
  }

  const webhook = env.INQUIRY_WEBHOOK_URL?.trim();
  if (!webhook) {
    logInquiryServerEvent("not_configured", 503);
    return { ok: false, status: 503, message: "not_configured" };
  }

  enrichPayloadWithCalculatorRecompute(payload);

  const delivery = await deliverInquiryToWebhook(webhook, payload, fetchImpl);
  if (!delivery.ok) {
    logInquiryServerEvent(delivery.message, delivery.status);
    return {
      ok: false,
      status: delivery.status,
      message: delivery.message,
    };
  }

  return { ok: true, message: "accepted" };
}

function enrichPayloadWithCalculatorRecompute(payload: InquiryPayload): void {
  const branch = payload.calculatorBranch;
  const rawAnswers = payload.calculatorAnswersJson;
  if (branch === undefined || rawAnswers === undefined) {
    return;
  }
  if (!isBranchId(branch)) {
    return;
  }
  try {
    const answers = parseFlowAnswers(JSON.parse(rawAnswers));
    const result = recomputeEstimate({
      branchId: branch,
      answers,
      ...(payload.calculatorClientTotal !== undefined
        ? { clientTotalLabelBg: payload.calculatorClientTotal }
        : {}),
    });
    const appendCopy = loadInquiryCalculatorAppend();
    const lines: string[] = [
      formatInquiryCalculatorLine(appendCopy.headerLine, {
        branch,
        tariffVersion: result.tariffVersion,
      }),
    ];
    if (result.totalLabelBg !== undefined) {
      lines.push(
        formatInquiryCalculatorLine(appendCopy.trustedTotalLine, {
          total: result.totalLabelBg,
        }),
      );
    }
    if (
      result.tampered &&
      payload.calculatorClientTotal !== undefined &&
      result.totalLabelBg !== undefined
    ) {
      lines.push(
        formatInquiryCalculatorLine(appendCopy.rejectedClientTotalLine, {
          total: payload.calculatorClientTotal,
        }),
      );
    }
    payload.message = `${payload.message}\n\n${lines.join("\n")}`;
    if (result.tampered && result.totalLabelBg !== undefined) {
      payload.calculatorClientTotal = result.totalLabelBg;
    }
  } catch {
    return;
  }
}

/**
 * Parses JSON inquiry body from the API door.
 *
 * @param body - Request JSON object.
 * @returns Normalized inquiry payload.
 * @throws {Error} When the body is not a JSON object.
 */
export function parseInquiryJson(body: unknown): InquiryPayload {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new Error("Invalid inquiry body");
  }
  const value = body as Record<string, unknown>;
  const payload: InquiryPayload = {
    name: jsonString(value["name"]),
    phone: jsonString(value["phone"]),
    email: jsonString(value["email"]),
    serviceCategory: jsonString(value["serviceCategory"]),
    location: jsonString(value["location"]),
    message: jsonString(value["message"]),
    consent: value["consent"] === true,
    companyWebsite: jsonString(value["companyWebsite"]),
  };
  const calculatorBranch = jsonString(value["calculatorBranch"]);
  const calculatorAnswersJson = jsonString(value["calculatorAnswersJson"]);
  const calculatorClientTotal = jsonString(value["calculatorClientTotal"]);
  if (calculatorBranch !== "") {
    payload.calculatorBranch = calculatorBranch;
  }
  if (calculatorAnswersJson !== "") {
    payload.calculatorAnswersJson = calculatorAnswersJson;
  }
  if (calculatorClientTotal !== "") {
    payload.calculatorClientTotal = calculatorClientTotal;
  }
  return payload;
}
