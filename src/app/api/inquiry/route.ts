/**
 * @file inquiry API door.
 */

import { NextResponse } from "next/server";
import {
  parseInquiryJson,
  processInquirySubmission,
} from "@/logic/contacts/processInquiry";
import { INQUIRY_MAX_BODY_BYTES } from "@/logic/contacts/inquiryFieldRules";

/**
 * Accepts a JSON inquiry submission.
 * {@link parseInquiryJson} {@link processInquirySubmission}
 *
 * @param request - Incoming POST with inquiry fields.
 * @returns JSON status for the client form.
 */
export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { message: "invalid_content_type" },
      { status: 415 },
    );
  }
  try {
    const raw = await request.text();
    if (raw.length > INQUIRY_MAX_BODY_BYTES) {
      return NextResponse.json(
        { message: "payload_too_large" },
        { status: 413 },
      );
    }
    const body: unknown = JSON.parse(raw);
    const payload = parseInquiryJson(body);
    const result = await processInquirySubmission(payload);
    if (!result.ok) {
      return NextResponse.json(
        { message: result.message, fieldErrors: result.fieldErrors },
        { status: result.status },
      );
    }
    return NextResponse.json({ message: result.message });
  } catch {
    return NextResponse.json({ message: "invalid_body" }, { status: 400 });
  }
}
