/**
 * @file public contact channel URL and display helpers.
 */

import { describe, expect, it } from "vitest";
import {
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildTelHrefFromPhone,
  buildTelUrl,
  formatDisplayPhone,
  toE164Phone,
} from "@/contracts/contacts/contactChannels";

describe("contactChannels", () => {
  // spec: K2-4
  it("formats env phone for display and tel href", () => {
    const raw = "0894235435";
    expect(formatDisplayPhone(raw)).toBe("0894 235 435");
    const e164 = toE164Phone(raw);
    expect(e164).toBe("+359894235435");
    if (e164 === null) {
      throw new Error("expected dialable phone");
    }
    expect(buildTelUrl(e164)).toBe("tel:+359894235435");
    expect(buildTelHrefFromPhone(raw)).toBe("tel:+359894235435");
  });

  // spec: K2-4
  it("buildTelHrefFromPhone strips spaces when E.164 normalization fails", () => {
    expect(buildTelHrefFromPhone("12 34")).toBe("tel:1234");
  });

  // spec: K2-5
  it("builds Gmail compose and mailto links for email", () => {
    const email = "owner@example.com";
    expect(buildMailtoUrl(email)).toBe("mailto:owner@example.com");
    expect(buildGmailComposeUrl(email)).toBe(
      "https://mail.google.com/mail/?view=cm&fs=1&to=owner%40example.com",
    );
  });
});
