/**
 * @file hand-off payload contract tests.
 */

import { describe, expect, it } from "vitest";

import {
  CALC_HANDOFF_STORAGE_KEY,
  isHandoffFresh,
  isWithinCalcStorageTtl,
  validateHandoffPayload,
} from "@/contracts/handoff/handoffPayload";

const SEVEN_DAY_MS = 7 * 24 * 60 * 60 * 1000;

const samplePayload = {
  version: 1 as const,
  savedAt: 1_700_000_000_000,
  tariffVersion: "2026-01",
  branch: "bathroom" as const,
  lines: [{ label: "Line", amount: "10 €" }],
  total: { label: "Total", value: "10 €" },
  service: "bathroom" as const,
  finalBg: {
    titleBg: "t",
    offerTitleBg: "o",
    includedGroupBg: "i",
    afterVisitGroupBg: "a",
    totalLabelBg: "tl",
    disclaimerBg: "d",
    eyebrowBg: "e",
  },
};

describe("handoffPayload", () => {
  // spec: C9.2-3
  it("validateHandoffPayload accepts the final SummaryBoard output shape", () => {
    expect(validateHandoffPayload(samplePayload)?.branch).toBe("bathroom");
    expect(
      validateHandoffPayload({ ...samplePayload, version: 2 }),
    ).toBeUndefined();
    expect(
      validateHandoffPayload({
        ...samplePayload,
        rawAnswers: { step1: {} },
      }),
    ).toBeUndefined();
    expect(
      validateHandoffPayload({
        ...samplePayload,
        name: "Visitor",
      }),
    ).toBeUndefined();
    expect(
      validateHandoffPayload({ ...samplePayload, service: "staircase" }),
    ).toBeUndefined();
  });

  // spec: C4.3-2
  it("isWithinCalcStorageTtl treats entries older than seven days as absent", () => {
    const savedAt = 1_000_000;
    expect(isWithinCalcStorageTtl(savedAt, savedAt + SEVEN_DAY_MS)).toBe(true);
    expect(isWithinCalcStorageTtl(savedAt, savedAt + SEVEN_DAY_MS + 1)).toBe(
      false,
    );
  });

  // spec: C4.3-2
  it("isHandoffFresh mirrors the shared TTL helper and rejects future savedAt", () => {
    const payload = validateHandoffPayload(samplePayload);
    if (payload === undefined) {
      throw new Error("invalid sample");
    }
    expect(isHandoffFresh(payload, payload.savedAt + SEVEN_DAY_MS)).toBe(true);
    expect(isHandoffFresh(payload, payload.savedAt + SEVEN_DAY_MS + 1)).toBe(
      false,
    );
    expect(isHandoffFresh(payload, payload.savedAt - 1)).toBe(false);
  });

  // spec: C9.2-4
  it("exports the calc:handoff storage key constant", () => {
    expect(CALC_HANDOFF_STORAGE_KEY).toBe("calc:handoff");
  });
});
