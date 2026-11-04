/**
 * @file UI-LOGIC-DATA.md — inquiry API door.
 */

import { NextResponse } from "next/server";
import {
  parseInquiryJson,
  processInquirySubmission,
} from "../../../site/inquiry/processInquiry";

/**
 * Accepts a JSON inquiry submission.
 * {@link parseInquiryJson} {@link processInquirySubmission}
 *
 * @param request - Incoming POST with inquiry fields.
 * @returns JSON status for the client form.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json();
    const payload = parseInquiryJson(body);
    const result = processInquirySubmission(payload);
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
