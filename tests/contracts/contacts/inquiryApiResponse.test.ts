/**
 * @file inquiry API response parsing.
 */

import { describe, expect, it } from "vitest";
import { parseInquiryApiResponse } from "../../../src/contracts/contacts/inquiryApiResponse";

describe("parseInquiryApiResponse", () => {
  it("parses message and fieldErrors", () => {
    expect(
      parseInquiryApiResponse({
        message: "validation_failed",
        fieldErrors: { email: "required" },
      }),
    ).toEqual({
      message: "validation_failed",
      fieldErrors: { email: "required" },
    });
  });

  it("rejects non-string message", () => {
    expect(() => parseInquiryApiResponse({ message: 1 })).toThrow();
  });
});
