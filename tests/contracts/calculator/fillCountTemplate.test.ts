/**
 * @file fillCountTemplate contract helper.
 */

import { describe, expect, it } from "vitest";
import { fillCountTemplate } from "@/contracts/calculator/fillCountTemplate";
import { buildOfferToggleLabels } from "@/contracts/calculator/offerToggleLabels";

describe("fillCountTemplate", () => {
  it("fills count placeholder", () => {
    expect(fillCountTemplate("Какво включва ({count})", 9)).toBe(
      "Какво включва (9)",
    );
  });
});

describe("buildOfferToggleLabels", () => {
  it("fills both toggle templates", () => {
    expect(
      buildOfferToggleLabels(
        {
          readyBadgeBg: "Готово",
          includedToggleBg: "Включено ({count})",
          afterToggleBg: "След ({count})",
        },
        3,
        2,
      ),
    ).toEqual({
      includedBg: "Включено (3)",
      afterBg: "След (2)",
    });
  });
});
