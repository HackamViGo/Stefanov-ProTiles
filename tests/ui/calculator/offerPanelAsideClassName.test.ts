/**
 * @file offer panel aside BEM classes (contacts must not use --final).
 */

import { describe, expect, it } from "vitest";
import { offerPanelAsideClassName } from "@/ui/components/molecules/calculator/offerLineVisibility";

describe("offerPanelAsideClassName", () => {
  it("uses --final only on the calculator final screen", () => {
    expect(offerPanelAsideClassName({ finalMode: true })).toBe(
      "calculator-offer calculator-offer--final",
    );
  });

  it("never applies --final when embedded in contacts handoff", () => {
    const className = offerPanelAsideClassName({
      finalMode: true,
      embedded: true,
    });
    expect(className).toBe("calculator-offer calculator-offer--embedded");
    expect(className).not.toContain("calculator-offer--final");
  });

  it("keeps the plain offer class on step screens", () => {
    expect(offerPanelAsideClassName({})).toBe("calculator-offer");
  });
});
