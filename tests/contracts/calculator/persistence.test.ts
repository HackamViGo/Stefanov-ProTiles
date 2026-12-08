/**
 * @file persistence helper tests.
 */

import { describe, expect, it } from "vitest";

import {
  buildHandoffPayload,
  buildSnapshot,
  createCalculatorStorageAdapter,
  isSnapshotFresh,
  parseSnapshot,
  parseStoredProgress,
  resolveHubBranchTileAction,
  resolveHubResumeBranches,
} from "@/contracts/calculator/persistence";
import { buildSummaryViewModel } from "@/contracts/calculator/summary";
import {
  CALC_HANDOFF_STORAGE_KEY,
  validateHandoffPayload,
} from "@/contracts/handoff/handoffPayload";
import {
  calculatorCatalogFixture,
  calculatorCatalogIndex,
  freshStepAnswers,
  makeBranchDocument,
  quantityClearsGroupStep,
  tilesMaterialCommitted,
  visibleTilesPath,
} from "../../helpers/calculatorFixtures";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";

const TARIFF = calculatorCatalogFixture().tariffVersion;

function fakeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("persistence — commit snapshots", () => {
  // spec: C4.2-1
  it("buildSnapshot stores only committed step answers, never a draft", () => {
    const snapshot = buildSnapshot({
      tariffVersion: TARIFF,
      savedAt: 1_000,
      priorCommitted: tilesMaterialCommitted(),
      commitStepId: "demolition",
      stepAnswers: {
        ...freshStepAnswers(),
        selected: { demolitionItems: ["demolishWalls"] },
        quantities: { demolishWalls: 2 },
      },
    });
    expect(snapshot.committed["demolition"]?.quantities["demolishWalls"]).toBe(
      2,
    );
    expect(snapshot.version).toBe(1);
    expect("draft" in snapshot).toBe(false);
    expect(snapshot.committed["demolition"]).not.toEqual(
      snapshot.committed["materialPick"],
    );
  });

  // spec: C4.2-6
  it("buildSnapshot overwrites an earlier step but keeps later commits", () => {
    const prior = {
      ...tilesMaterialCommitted(),
      demolition: {
        ...freshStepAnswers(),
        selected: { demolitionItems: ["demolishWalls"] },
        quantities: { demolishWalls: 1 },
      },
      tilesOnly: {
        ...freshStepAnswers(),
        selected: { tilesGroup: ["tileA"] },
      },
    };
    const snapshot = buildSnapshot({
      tariffVersion: TARIFF,
      savedAt: 2_000,
      priorCommitted: prior,
      commitStepId: "demolition",
      stepAnswers: {
        ...freshStepAnswers(),
        selected: { demolitionItems: ["demolishWalls"] },
        quantities: { demolishWalls: 5 },
      },
    });
    expect(snapshot.committed["tilesOnly"]?.selected["tilesGroup"]).toEqual([
      "tileA",
    ]);
    expect(snapshot.committed["demolition"]?.quantities["demolishWalls"]).toBe(
      5,
    );
  });
});

describe("persistence — TTL and tariff version", () => {
  const sample = buildSnapshot({
    tariffVersion: TARIFF,
    savedAt: 1_000_000,
    priorCommitted: {},
    commitStepId: "materialPick",
    stepAnswers: tilesMaterialCommitted()["materialPick"] ?? freshStepAnswers(),
  });

  // spec: C4.3-2
  it("isSnapshotFresh uses the shared seven-day TTL helper", () => {
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    expect(isSnapshotFresh(sample, sample.savedAt + sevenDays)).toBe(true);
    expect(isSnapshotFresh(sample, sample.savedAt + sevenDays + 1)).toBe(false);
  });

  // spec: C4.3-3
  it("parseSnapshot drops progress when tariffVersion mismatches the catalog", () => {
    expect(parseSnapshot(sample, TARIFF)?.tariffVersion).toBe(TARIFF);
    expect(parseSnapshot(sample, "other-tariff")).toBeUndefined();
  });

  // spec: C4.3-2
  it("parseStoredProgress returns undefined for malformed JSON strings", () => {
    const now = sample.savedAt;
    expect(parseStoredProgress('{"version": 2}', TARIFF, now)).toBeUndefined();
    expect(parseStoredProgress("{broken", TARIFF, now)).toBeUndefined();
    expect(parseStoredProgress(null, TARIFF, now)).toBeUndefined();
    const ok = JSON.stringify(sample);
    expect(parseStoredProgress(ok, TARIFF, now)?.tariffVersion).toBe(TARIFF);
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    expect(
      parseStoredProgress(ok, TARIFF, sample.savedAt + sevenDays + 1),
    ).toBeUndefined();
  });
});

describe("persistence — storage adapter progress", () => {
  // spec: C4.3-1
  it("the adapter isolates each branch progress key", () => {
    const storage = fakeStorage();
    const adapter = createCalculatorStorageAdapter(storage);
    adapter.writeProgress("bathroom", "{}");
    adapter.writeProgress("exterior", "[]");
    expect(adapter.readProgress("bathroom")).toBe("{}");
    expect(adapter.readProgress("interior")).toBeNull();
    expect(storage.getItem("calc:progress:bathroom")).toBe("{}");
  });

  // spec: C4.3-4
  it("clearProgress removes only the requested branch key", () => {
    const adapter = createCalculatorStorageAdapter(fakeStorage());
    adapter.writeProgress("bathroom", "stay");
    adapter.writeProgress("exterior", "go");
    adapter.clearProgress("exterior");
    expect(adapter.readProgress("bathroom")).toBe("stay");
    expect(adapter.readProgress("exterior")).toBeNull();
  });

  // spec: C4.4-3
  it("resolveHubBranchTileAction opens fresh tiles and shows resume dialog for stored progress", () => {
    expect(
      resolveHubBranchTileAction({ disabled: true, hasStoredProgress: false }),
    ).toBe("ignore");
    expect(
      resolveHubBranchTileAction({ disabled: false, hasStoredProgress: true }),
    ).toBe("resume-dialog");
    expect(
      resolveHubBranchTileAction({ disabled: false, hasStoredProgress: false }),
    ).toBe("open-branch");
  });

  // spec: C4.4-1
  it("resolveHubResumeBranches lists branches with fresh stored progress", () => {
    const adapter = createCalculatorStorageAdapter(fakeStorage());
    const snapshot = buildSnapshot({
      tariffVersion: "v1",
      savedAt: Date.now(),
      priorCommitted: {},
      commitStepId: "developedArea",
      stepAnswers: freshStepAnswers(),
    });
    adapter.writeProgress("bathroom", JSON.stringify(snapshot));
    const found = resolveHubResumeBranches({
      categoryIds: ["bathroom", "interior"],
      tariffVersion: "v1",
      readProgress: (id) => adapter.readProgress(id),
      nowMs: Date.now(),
    });
    expect(found["bathroom"]).toBe(true);
    expect(found["interior"]).toBeUndefined();
  });

  // spec: C4.3-5
  it("clearHandoff removes the calc hand-off key", () => {
    const backing = fakeStorage();
    const adapter = createCalculatorStorageAdapter(backing);
    backing.setItem(CALC_HANDOFF_STORAGE_KEY, "payload");
    adapter.clearHandoff();
    expect(backing.getItem(CALC_HANDOFF_STORAGE_KEY)).toBeNull();
  });
});

describe("persistence — storage adapter hand-off", () => {
  // spec: C4.3-5
  it("writeHandoff overwrites the previous hand-off payload", () => {
    const backing = fakeStorage();
    const adapter = createCalculatorStorageAdapter(backing);
    adapter.writeHandoff("first");
    adapter.writeHandoff("second");
    expect(backing.getItem(CALC_HANDOFF_STORAGE_KEY)).toBe("second");
  });

  // spec: C9.2-3
  it("buildHandoffPayload matches the hand-off schema", () => {
    const { branch, visible } = visibleTilesPath();
    const summary = buildSummaryViewModel({
      branch,
      visibleSteps: visible,
      committed: tilesMaterialCommitted(),
      index: calculatorCatalogIndex(),
      labels,
    });
    const payload = buildHandoffPayload({
      branch,
      summary,
      savedAt: 1_700_000_000_000,
      tariffVersion: TARIFF,
    });
    expect(payload).toBeDefined();
    expect(validateHandoffPayload(payload)?.service).toBe("exterior");
    expect(
      validateHandoffPayload({ ...payload, lines: [{ label: "" }] }),
    ).toBeUndefined();
  });

  // spec: C9.2-3
  it("buildHandoffPayload maps staircase branch to stairs service", () => {
    const branch = makeBranchDocument([quantityClearsGroupStep()]);
    const branchStairs = { ...branch, id: "staircase" as const };
    const summary = buildSummaryViewModel({
      branch: branchStairs,
      visibleSteps: branchStairs.steps,
      committed: {},
      index: calculatorCatalogIndex(),
      labels,
    });
    const payload = buildHandoffPayload({
      branch: branchStairs,
      summary,
      savedAt: 1_700_000_000_000,
      tariffVersion: TARIFF,
    });
    expect(payload?.service).toBe("stairs");
  });
});
