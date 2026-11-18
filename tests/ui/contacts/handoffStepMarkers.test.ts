/**
 * @file hand-off progress step markers.
 */

import { describe, expect, it } from "vitest";
import {
  handoffStepAriaCurrent,
  handoffStepIsDone,
} from "@/ui/components/molecules/handoffStepMarkers";

describe("handoffStepMarkers", () => {
  it("marks step 1 as current and step 0 as done", () => {
    expect(handoffStepIsDone(0)).toBe(true);
    expect(handoffStepIsDone(1)).toBe(false);
    expect(handoffStepAriaCurrent(1)).toBe("step");
    expect(handoffStepAriaCurrent(0)).toBeUndefined();
    expect(handoffStepAriaCurrent(2)).toBeUndefined();
  });
});
