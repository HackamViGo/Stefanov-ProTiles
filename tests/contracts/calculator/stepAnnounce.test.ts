/**
 * @file step progress announce template (U13).
 */

import { describe, expect, it } from "vitest";
import { formatStepProgressAnnounce } from "@/contracts/calculator/stepAnnounce";

describe("formatStepProgressAnnounce", () => {
  it("fills current and total placeholders", () => {
    expect(
      formatStepProgressAnnounce("Стъпка {current} от {total}", 2, 4),
    ).toBe("Стъпка 2 от 4");
  });
});
