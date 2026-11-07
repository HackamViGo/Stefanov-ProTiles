/**
 * @file validates and accepts inquiry submissions.
 */

import type { BranchId } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import type { InquiryPayload, InquiryProcessResult } from "./inquiryTypes";
import { recomputeEstimate } from "../calculator/recomputeEstimate";
import {
  formatInquiryCalculatorLine,
  loadInquiryCalculatorAppend,
} from "./loadInquiryCalculatorAppend";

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

  const webhook = env.INQUIRY_WEBHOOK_URL?.trim();
  if (!webhook) {
    return { ok: false, status: 503, message: "not_configured" };
  }

  enrichPayloadWithCalculatorRecompute(payload);

  return { ok: true, message: "accepted" };
}

const BRANCH_IDS: BranchId[] = [
  "bathroom",
  "interior",
  "exterior",
  "staircase",
];

function enrichPayloadWithCalculatorRecompute(payload: InquiryPayload): void {
  const branch = payload.calculatorBranch;
  const rawAnswers = payload.calculatorAnswersJson;
  if (branch === undefined || rawAnswers === undefined) {
    return;
  }
  if (!BRANCH_IDS.includes(branch as BranchId)) {
    return;
  }
  try {
    const answers = JSON.parse(rawAnswers) as FlowAnswers;
    const result = recomputeEstimate({
      branchId: branch as BranchId,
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
    if (
      result.tampered &&
      result.totalLabelBg !== undefined
    ) {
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
  if (typeof body !== "object" || body === null) {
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
