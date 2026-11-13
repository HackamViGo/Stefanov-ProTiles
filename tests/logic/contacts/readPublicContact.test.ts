/**
 * @file public contact env normalization.
 */

import { describe, expect, it } from "vitest";
import { readPublicContactInfo } from "../../../src/logic/contacts/readPublicContact";

describe("readPublicContactInfo", () => {
  it("trims values and returns null for blank env entries", () => {
    const info = readPublicContactInfo({
      ...process.env,
      NEXT_PUBLIC_CONTACT_EMAIL: "  owner@example.com  ",
      NEXT_PUBLIC_CONTACT_PHONE: "   ",
    });
    expect(info.email).toBe("owner@example.com");
    expect(info.phone).toBeNull();
  });
});
