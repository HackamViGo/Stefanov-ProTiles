/**
 * @file calculator motion helpers.
 */

import { describe, expect, it } from "vitest";
import {
  CALCULATOR_AUTO_ADVANCE_MS,
  calculatorAutoAdvanceDelayMs,
  calculatorScrollBehavior,
} from "@/ui/hooks/calculator/flow/effects/calculatorFlowMotion";

describe("calculatorFlowMotion", () => {
  it("uses 300 ms auto-advance when motion is allowed", () => {
    expect(calculatorAutoAdvanceDelayMs(false)).toBe(
      CALCULATOR_AUTO_ADVANCE_MS,
    );
  });

  it("skips auto-advance delay under reduced motion", () => {
    expect(calculatorAutoAdvanceDelayMs(true)).toBe(0);
  });

  it("uses instant scroll under reduced motion", () => {
    expect(calculatorScrollBehavior(true)).toBe("auto");
    expect(calculatorScrollBehavior(false)).toBe("smooth");
  });
});
