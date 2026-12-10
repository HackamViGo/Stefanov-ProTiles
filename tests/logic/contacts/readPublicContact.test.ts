/**
 * @file public contact env normalization (K2-1).
 */

import { describe, expect, it } from "vitest";
import { readPublicContactInfo } from "@/logic/contacts/readPublicContact";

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
});
