/**
 * @file hand-off SummaryBoard mapping and group derivation (K4-3, K4-5).
 */

import { describe, expect, it } from "vitest";

import { partitionLines } from "@/contracts/calculator/summary";
import { buildHandoffSummaryBoardProps } from "@/contracts/handoff/handoffSummaryBoard";
import { goldenHandoffPayloadFixture } from "../../helpers/handoffRoundTripFixture";

describe("handoffSummaryBoard — groups", () => {
  // spec: K4-5
  it("stores final board groups from partitionLines on Hook write", () => {
    const { payload, summary } = goldenHandoffPayloadFixture();
    const partitioned = partitionLines(summary.lines);
    const expectedIncluded = [
      ...partitioned.counting,
      ...partitioned.included,
    ].map((line) => line.label);
    const expectedAfter = partitioned.afterVisit.map((line) => line.label);
    expect(payload.boardGroups.included.map((line) => line.label)).toEqual(
      expectedIncluded,
    );
    expect(payload.boardGroups.afterVisit.map((line) => line.label)).toEqual(
      expectedAfter,
    );
  });
});

describe("handoffSummaryBoard — embedded props", () => {
  // spec: K4-3
  it("buildHandoffSummaryBoardProps maps stored board groups to rows", () => {
    const { payload } = goldenHandoffPayloadFixture();
    const props = buildHandoffSummaryBoardProps({
      payload,
      totalLabelBg: "Ориентировъчна цена",
    });
    expect(props.includedLines).toHaveLength(
      payload.boardGroups.included.length,
    );
    expect(props.afterVisitLines).toHaveLength(
      payload.boardGroups.afterVisit.length,
    );
    expect(props.total.value).toBe(payload.total.value);
  });
});
