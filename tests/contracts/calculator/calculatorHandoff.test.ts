/**
 * @file calculator contacts hand-off query parsing.
 */

import { describe, expect, it } from "vitest";
import {
  calculatorBranchToServiceCategory,
  parseCalculatorHandoff,
} from "../../../src/contracts/calculator/calculatorHandoff";

describe("parseCalculatorHandoff", () => {
  it("parses branch, answers, and total from query string", () => {
    const params = new URLSearchParams({
      calculatorBranch: "bathroom",
      calculatorAnswers: JSON.stringify({
        selected: {},
        quantities: {},
        escapes: [],
        prompts: {},
      }),
      calculatorTotal: "от 1 250 €",
    });
    const handoff = parseCalculatorHandoff(params);
    expect(handoff?.branchId).toBe("bathroom");
    expect(handoff?.clientTotalLabelBg).toBe("от 1 250 €");
    expect(calculatorBranchToServiceCategory("staircase")).toBe("stairs");
  });

  it("returns undefined when answers are invalid JSON", () => {
    const params = new URLSearchParams({
      calculatorBranch: "interior",
      calculatorAnswers: "{bad",
    });
    expect(parseCalculatorHandoff(params)).toBeUndefined();
  });
});
