/**
 * @file hand-off payload contract tests.
 */

import { describe, expect, it } from "vitest";

import {
  CALC_HANDOFF_STORAGE_KEY,
  isHandoffFresh,
  isWithinCalcStorageTtl,
  readHandoffPayloadFromStorage,
  validateHandoffPayload,
} from "@/contracts/handoff/handoffPayload";

const DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAY_MS = 30 * DAY_MS;

const samplePayload = {
  version: 1 as const,
  savedAt: 1_700_000_000_000,
  tariffVersion: "2026-01",
  branch: "bathroom" as const,
  lines: [{ label: "Line", amount: "10 €" }],
  boardGroups: {
    included: [{ label: "Line", amount: "10 €" }],
    afterVisit: [],
  },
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

describe("handoffPayload — validateHandoffPayload", () => {
  // spec: C9.2-3
  it("accepts the final SummaryBoard output shape", () => {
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
    expect(
      validateHandoffPayload({ ...samplePayload, display: { included: [] } }),
    ).toBeUndefined();
  });

  // spec: K4-1
  it("rejects legacy payloads with string badges or missing boardGroups", () => {
    expect(
      validateHandoffPayload({
        ...samplePayload,
        lines: [{ label: "Line", badge: "след оглед" }],
      }),
    ).toBeUndefined();
    expect(
      validateHandoffPayload({ ...samplePayload, boardGroups: undefined }),
    ).toBeUndefined();
  });
});

describe("handoffPayload — TTL", () => {
  // spec: C4.3-2
  it("isWithinCalcStorageTtl treats entries older than 30 days as absent", () => {
    const savedAt = 1_000_000;
    expect(isWithinCalcStorageTtl(savedAt, savedAt + 8 * DAY_MS)).toBe(true);
    expect(isWithinCalcStorageTtl(savedAt, savedAt + 29 * DAY_MS)).toBe(true);
    expect(isWithinCalcStorageTtl(savedAt, savedAt + 31 * DAY_MS)).toBe(false);
    expect(isWithinCalcStorageTtl(savedAt, savedAt + THIRTY_DAY_MS)).toBe(true);
    expect(isWithinCalcStorageTtl(savedAt, savedAt + THIRTY_DAY_MS + 1)).toBe(
      false,
    );
  });

  // spec: C4.3-2
  it("isHandoffFresh mirrors the shared TTL helper and rejects future savedAt", () => {
    const payload = validateHandoffPayload(samplePayload);
    if (payload === undefined) {
      throw new Error("invalid sample");
    }
    expect(isHandoffFresh(payload, payload.savedAt + 8 * DAY_MS)).toBe(true);
    expect(isHandoffFresh(payload, payload.savedAt + 29 * DAY_MS)).toBe(true);
    expect(isHandoffFresh(payload, payload.savedAt + 31 * DAY_MS)).toBe(false);
    expect(isHandoffFresh(payload, payload.savedAt + THIRTY_DAY_MS)).toBe(true);
    expect(isHandoffFresh(payload, payload.savedAt + THIRTY_DAY_MS + 1)).toBe(
      false,
    );
    expect(isHandoffFresh(payload, payload.savedAt - 1)).toBe(false);
  });
});

describe("handoffPayload — storage helpers", () => {
  // spec: C9.2-4
  it("exports the calc:handoff storage key constant", () => {
    expect(CALC_HANDOFF_STORAGE_KEY).toBe("calc:handoff");
  });

  // spec: K4-1
  it("readHandoffPayloadFromStorage returns fresh valid JSON only", () => {
    const now = samplePayload.savedAt + 1000;
    expect(
      readHandoffPayloadFromStorage(JSON.stringify(samplePayload), now)?.branch,
    ).toBe("bathroom");
    expect(readHandoffPayloadFromStorage(null, now)).toBeUndefined();
    expect(readHandoffPayloadFromStorage("{", now)).toBeUndefined();
    expect(
      readHandoffPayloadFromStorage(JSON.stringify({}), now),
    ).toBeUndefined();
    const staleAt = samplePayload.savedAt + THIRTY_DAY_MS + 1;
    expect(
      readHandoffPayloadFromStorage(JSON.stringify(samplePayload), staleAt),
    ).toBeUndefined();
  });
});
