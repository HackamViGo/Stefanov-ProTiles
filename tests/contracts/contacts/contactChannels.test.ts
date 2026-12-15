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
  formatMaskedPhone,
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

  // spec: C13-2
  it("masks all but the first two national digits", () => {
    expect(formatMaskedPhone("0894235435")).toBe("+359 89X XXX XXX");
    expect(formatMaskedPhone("+359 894 235 435")).toBe("+359 89X XXX XXX");
  });

  // spec: C13-2
  it("throws on a phone that is not a Bulgarian mobile number", () => {
    expect(() => formatMaskedPhone("12")).toThrow(/12/);
  });

  // spec: K3-1
  it("prefills subject and body in the Gmail compose and mailto links", () => {
    const draft = { subject: "Запитване", body: "Име: Иван\nТелефон: 1" };
    const gmail = new URL(buildGmailComposeUrl("a@b.bg", draft));
    expect(gmail.searchParams.get("to")).toBe("a@b.bg");
    expect(gmail.searchParams.get("su")).toBe("Запитване");
    expect(gmail.searchParams.get("body")).toBe(draft.body);
    const mailto = buildMailtoUrl("a@b.bg", draft);
    expect(mailto.startsWith("mailto:a@b.bg?subject=")).toBe(true);
    const query = new URLSearchParams(mailto.slice(mailto.indexOf("?")));
    expect(query.get("subject")).toBe("Запитване");
    expect(query.get("body")).toBe("Име: Иван\r\nТелефон: 1");
  });
});
