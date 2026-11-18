/**
 * @file offer line collapse helper.
 */

import { describe, expect, it } from "vitest";
import type { EstimateLineViewModel } from "@/contracts/calculator/viewModels";
import {
  OFFER_COLLAPSE_THRESHOLD,
  offerLinesClassName,
  visibleOfferLines,
} from "@/ui/components/molecules/calculator/offerLineVisibility";

function line(id: string): EstimateLineViewModel {
  return {
    id,
    group: "included",
    labelBg: id,
    priceLabelBg: "1 €",
  };
}

describe("visibleOfferLines", () => {
  it("collapses long lists on question screens", () => {
    const lines = Array.from({ length: 8 }, (_, index) => line(String(index)));
    const result = visibleOfferLines(lines, false, false);
    expect(result.lines).toHaveLength(OFFER_COLLAPSE_THRESHOLD - 1);
    expect(result.hiddenCount).toBe(
      lines.length - (OFFER_COLLAPSE_THRESHOLD - 1),
    );
  });

  it("shows all lines in final mode", () => {
    const lines = Array.from({ length: 8 }, (_, index) => line(String(index)));
    const result = visibleOfferLines(lines, false, true);
    expect(result.lines).toHaveLength(8);
    expect(result.hiddenCount).toBe(0);
  });
});

describe("offerLinesClassName", () => {
  it("adds chips modifier for after group in final mode", () => {
    expect(offerLinesClassName(true, "after")).toBe(
      "calculator-offer__lines calculator-offer__lines--chips",
    );
  });
});
