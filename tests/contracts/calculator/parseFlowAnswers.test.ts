/**
 * @file runtime validation for FlowAnswers.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { parseFlowAnswers } from "../../../src/contracts/calculator/parseFlowAnswers";

describe("parseFlowAnswers", () => {
  it("accepts empty answers", () => {
    expect(parseFlowAnswers(emptyFlowAnswers())).toEqual(emptyFlowAnswers());
  });

  it("rejects non-object roots", () => {
    expect(() => parseFlowAnswers(null)).toThrow();
  });

  it("rejects invalid prompt values", () => {
    expect(() =>
      parseFlowAnswers({
        ...emptyFlowAnswers(),
        prompts: { debris: "maybe" },
      }),
    ).toThrow(/"yes" or "no"/);
  });

  it("rejects non-finite quantities", () => {
    expect(() =>
      parseFlowAnswers({
        ...emptyFlowAnswers(),
        quantities: { area: Number.NaN },
      }),
    ).toThrow(/finite/);
  });
});
