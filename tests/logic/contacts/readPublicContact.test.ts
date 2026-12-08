/**
 * @file public contact env normalization (K2-1).
 */

import { describe, expect, it } from "vitest";
import { readPublicContactInfo } from "@/logic/contacts/readPublicContact";

describe("readPublicContactInfo", () => {
  // spec: K2-1
  it("trims values and returns null for blank env entries", () => {
    const info = readPublicContactInfo({
      ...process.env,
      NEXT_PUBLIC_CONTACT_EMAIL: "  owner@example.com  ",
      NEXT_PUBLIC_CONTACT_PHONE: " 0894235435 ",
    });
    expect(info.email).toBe("owner@example.com");
    expect(info.phone).toBe("0894235435");
  });

  // spec: K2-1
  it("reports no phone when env is unset", () => {
    const info = readPublicContactInfo({
      ...process.env,
      NEXT_PUBLIC_CONTACT_PHONE: "   ",
      NEXT_PUBLIC_CONTACT_EMAIL: "",
    });
    expect(info.phone).toBeNull();
  });
});
