/**
 * @file inquiry service category allowlist vs content.
 */

import { describe, expect, it } from "vitest";
import {
  INQUIRY_SERVICE_CATEGORY_IDS,
  type InquiryServiceCategoryId,
  isInquiryServiceCategoryId,
} from "../../../src/contracts/contacts/inquiryServiceCategories";
import { readContentJson } from "../../../src/logic/shared/readContentJson";

describe("inquiry service categories", () => {
  it("matches content/contacts service category values", () => {
    const raw = readContentJson("content/contacts/contacts.json") as {
      serviceCategories: { value: string }[];
    };
    const contentValues = raw.serviceCategories.map((entry) => entry.value);
    expect([...INQUIRY_SERVICE_CATEGORY_IDS].sort()).toEqual(
      [...contentValues].sort(),
    );
  });

  it("type guard accepts only allowlisted ids", () => {
    const sample: InquiryServiceCategoryId = "bathroom";
    expect(isInquiryServiceCategoryId(sample)).toBe(true);
    expect(isInquiryServiceCategoryId("unknown")).toBe(false);
  });
});
