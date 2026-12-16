/**
 * @file public contact env normalization (K2-1).
 */

import { describe, expect, it } from "vitest";
import { readPublicContactInfo } from "@/logic/shared/readPublicContact";

describe("readPublicContactInfo", () => {
  // spec: K2-1
  it("trims the phone value", () => {
    const info = readPublicContactInfo({
      ...process.env,
      NEXT_PUBLIC_CONTACT_PHONE: " 0894235435 ",
    });
    expect(info.phone).toBe("0894235435");
  });

  // spec: K2-1
  it("reports no phone when env is unset", () => {
    const info = readPublicContactInfo({
      ...process.env,
      NEXT_PUBLIC_CONTACT_PHONE: "   ",
    });
    expect(info.phone).toBeNull();
  });

  // spec: K3-1
  it("trims the email and reports none when env is blank", () => {
    expect(
      readPublicContactInfo({
        ...process.env,
        NEXT_PUBLIC_CONTACT_EMAIL: " office@example.com ",
      }).email,
    ).toBe("office@example.com");
    expect(
      readPublicContactInfo({ ...process.env, NEXT_PUBLIC_CONTACT_EMAIL: " " })
        .email,
    ).toBeNull();
  });
});
