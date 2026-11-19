/**
 * @file end-to-end inquiry accept only when webhook accepts.
 */

import { describe, expect, it, vi } from "vitest";
import {
  parseInquiryJson,
  processInquirySubmission,
} from "../../../src/logic/contacts/processInquiry";
import { inquiryTestEnv, inquiryValidBody } from "./inquiryTestFixtures";

describe("inquiry delivery path", () => {
  it("returns accepted only after webhook responds 200", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }));
    const payload = parseInquiryJson(inquiryValidBody());
    const result = await processInquirySubmission(
      payload,
      inquiryTestEnv(),
      fetchImpl,
    );
    expect(result).toEqual({ ok: true, message: "accepted" });
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("returns delivery_failed when webhook rejects", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 500 }));
    const payload = parseInquiryJson(inquiryValidBody());
    const result = await processInquirySubmission(
      payload,
      inquiryTestEnv(),
      fetchImpl,
    );
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.message).toBe("delivery_failed");
    expect(result.status).toBe(502);
  });

  it("does not call webhook for honeypot submissions", async () => {
    const fetchImpl = vi.fn();
    const payload = parseInquiryJson(
      inquiryValidBody({ companyWebsite: "https://spam.test" }),
    );
    const result = await processInquirySubmission(
      payload,
      inquiryTestEnv(),
      fetchImpl,
    );
    expect(result).toEqual({ ok: true, message: "accepted" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
