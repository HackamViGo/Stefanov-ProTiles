/**
 * @file inquiry server logging without PII.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { logInquiryServerEvent } from "../../../src/logic/contacts/logInquiryServerEvent";

describe("logInquiryServerEvent", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs only code and status", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logInquiryServerEvent("delivery_failed", 502);
    expect(spy).toHaveBeenCalledOnce();
    const line = String(spy.mock.calls[0]?.[0]);
    expect(line).toContain("delivery_failed");
    expect(line).toContain("502");
    expect(line).not.toMatch(/@/);
    expect(line).not.toMatch(/0888/);
  });
});
