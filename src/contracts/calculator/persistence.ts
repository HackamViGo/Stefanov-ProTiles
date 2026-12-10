/**
 * @file commit snapshots, TTL and hand-off payload builders (SPEC §4.3, §9.2).
 */

import { z } from "zod";

import {
  CALC_HANDOFF_STORAGE_KEY,
  isWithinCalcStorageTtl,
  type HandoffLine,
  type HandoffPayload,
  validateHandoffPayload,
} from "../handoff/handoffPayload";
import type { BranchDocument } from "./types";
import {
  stepAnswersSchema,
  type CommittedAnswers,
  type StepAnswers,
} from "./types";
import {
  partitionLines,
  type SummaryLine,
  type SummaryViewModel,
} from "./summary";

const SNAPSHOT_VERSION = 1 as const;

const progressSnapshotSchema = z
  .object({
    version: z.literal(SNAPSHOT_VERSION),
    tariffVersion: z.string().min(1),
    savedAt: z.number().int().positive(),
    committed: z.record(z.string().min(1), stepAnswersSchema),
    skippedToFinal: z.boolean().optional(),
  })
  .strict();

/** Parsed branch progress snapshot stored under `calc:progress:<branch>`. */
export type ProgressSnapshot = z.infer<typeof progressSnapshotSchema>;

/**
 * Builds the commit snapshot written on Continue or auto-advance (SPEC C4.2-1, C4.2-6).
 *
 * Draft answers are never stored; only explicit commits write progress.
 *
 * @param input - Prior commits, the step being committed and tariff metadata.
 * @returns Serializable snapshot for one branch progress key.
 */
export function buildSnapshot(input: {
  tariffVersion: string;
  savedAt: number;
  priorCommitted: CommittedAnswers;
  commitStepId: string;
  stepAnswers: StepAnswers;
  skippedToFinal?: boolean;
}): ProgressSnapshot {
  return {
    version: SNAPSHOT_VERSION,
    tariffVersion: input.tariffVersion,
    savedAt: input.savedAt,
    committed: {
      ...input.priorCommitted,
      [input.commitStepId]: input.stepAnswers,
    },
    ...(input.skippedToFinal === true ? { skippedToFinal: true as const } : {}),
  };
}

/**
 * Parses stored progress JSON (SPEC C4.3-2, C4.3-3).
 *
 * @param raw - JSON value from storage.
 * @param catalogTariffVersion - Current catalog tariff id.
 * @returns Parsed snapshot, or undefined when shape or tariff is invalid.
 */
export function parseSnapshot(
  raw: unknown,
  catalogTariffVersion: string,
): ProgressSnapshot | undefined {
  const parsed = progressSnapshotSchema.safeParse(raw);
  if (!parsed.success) {
    return undefined;
  }
  if (parsed.data.tariffVersion !== catalogTariffVersion) {
    return undefined;
  }
  return parsed.data;
}

/**
 * Reads one progress key string, parses JSON and validates (SPEC C4.3-2).
 *
 * @param raw - Raw JSON string from storage, or null when absent.
 * @param catalogTariffVersion - Current catalog tariff id.
 * @param nowMs - Current epoch milliseconds for the seven-day TTL window.
 * @returns Parsed snapshot, or undefined when absent, invalid, expired or mismatched.
 */
export function parseStoredProgress(
  raw: string | null,
  catalogTariffVersion: string,
  nowMs: number,
): ProgressSnapshot | undefined {
  if (raw === null) {
    return undefined;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }
  const snapshot = parseSnapshot(parsed, catalogTariffVersion);
  if (snapshot === undefined) {
    return undefined;
  }
  if (!isSnapshotFresh(snapshot, nowMs)) {
    return undefined;
  }
  return snapshot;
}

/**
 * Whether a snapshot timestamp is inside the shared seven-day window (SPEC C4.3-2).
 *
 * @param snapshot - Parsed progress snapshot.
 * @param nowMs - Current epoch milliseconds.
 * @returns True when progress may be resumed.
 */
export function isSnapshotFresh(
  snapshot: ProgressSnapshot,
  nowMs: number,
): boolean {
  return isWithinCalcStorageTtl(snapshot.savedAt, nowMs);
}

const HANDOFF_SERVICE_BY_BRANCH = {
  bathroom: "bathroom",
  interior: "interior",
  exterior: "exterior",
  staircase: "stairs",
} as const satisfies Record<BranchDocument["id"], HandoffPayload["service"]>;

type HandoffFinalBg = HandoffPayload["finalBg"];

function handoffLineFromSummary(line: SummaryLine): HandoffLine {
  return {
    label: line.label,
    ...(line.note !== undefined ? { note: line.note } : {}),
    ...(line.amount !== undefined ? { amount: line.amount } : {}),
    ...(line.badge !== undefined
      ? {
          badge: {
            variant: line.badge.variant,
            label: line.badge.label,
          },
        }
      : {}),
  };
}

function handoffLines(lines: SummaryLine[]): HandoffPayload["lines"] {
  return lines.map(handoffLineFromSummary);
}

function handoffBoardGroups(
  lines: SummaryLine[],
): HandoffPayload["boardGroups"] {
  const partitioned = partitionLines(lines);
  return {
    included: [...partitioned.counting, ...partitioned.included].map(
      handoffLineFromSummary,
    ),
    afterVisit: partitioned.afterVisit.map(handoffLineFromSummary),
  };
}

/**
 * Builds the Hook hand-off payload from a final summary view (SPEC C9.2-3).
 *
 * @param input - Branch, final view model and write metadata.
 * @returns Validated payload, or undefined when the view model cannot serialize.
 */
export function buildHandoffPayload(input: {
  branch: BranchDocument;
  summary: SummaryViewModel;
  savedAt: number;
  tariffVersion: string;
}): HandoffPayload | undefined {
  const finalBg: HandoffFinalBg = {
    titleBg: input.branch.finalBg.titleBg,
    offerTitleBg: input.branch.finalBg.offerTitleBg,
    includedGroupBg: input.branch.finalBg.includedGroupBg,
    afterVisitGroupBg: input.branch.finalBg.afterVisitGroupBg,
    totalLabelBg: input.branch.finalBg.totalLabelBg,
    disclaimerBg: input.branch.finalBg.disclaimerBg,
    eyebrowBg: input.branch.finalBg.eyebrowBg,
  };
  const payload: HandoffPayload = {
    version: 1,
    savedAt: input.savedAt,
    tariffVersion: input.tariffVersion,
    branch: input.branch.id,
    lines: handoffLines(input.summary.lines),
    boardGroups: handoffBoardGroups(input.summary.lines),
    total: input.summary.total,
    service: HANDOFF_SERVICE_BY_BRANCH[input.branch.id],
    finalBg,
  };
  return validateHandoffPayload(payload);
}

function progressStorageKey(branchId: BranchDocument["id"]): string {
  return `calc:progress:${branchId}`;
}

/** Hub tile click outcome after storage read (SPEC C4.4-3). */
export type HubBranchTileAction = "ignore" | "resume-dialog" | "open-branch";

/**
 * Resolves what happens when the visitor activates a hub tile.
 *
 * @param input - Tile availability and stored progress flag.
 * @returns Ignore, open resume dialog, or navigate into the branch.
 */
export function resolveHubBranchTileAction(input: {
  disabled: boolean;
  hasStoredProgress: boolean;
}): HubBranchTileAction {
  if (input.disabled) {
    return "ignore";
  }
  if (input.hasStoredProgress) {
    return "resume-dialog";
  }
  return "open-branch";
}

/**
 * Returns branch ids whose progress keys are fresh and valid after mount read (SPEC C4.4-1).
 *
 * @param input - Hub category ids, tariff version and storage reader.
 * @returns Map of branch ids eligible for the resume badge.
 */
export function resolveHubResumeBranches(input: {
  categoryIds: ReadonlyArray<BranchDocument["id"]>;
  tariffVersion: string;
  readProgress: (branchId: BranchDocument["id"]) => string | null;
  nowMs: number;
}): Record<string, true> {
  const found: Record<string, true> = {};
  for (const branchId of input.categoryIds) {
    const raw = input.readProgress(branchId);
    const snapshot = parseStoredProgress(raw, input.tariffVersion, input.nowMs);
    if (snapshot !== undefined) {
      found[branchId] = true;
    }
  }
  return found;
}

/** Injected storage wrapper for branch progress and hand-off keys. */
export type CalculatorStorageAdapter = {
  /** Reads raw JSON for one branch progress key. */
  readProgress: (branchId: BranchDocument["id"]) => string | null;
  /** Writes raw JSON for one branch progress key. */
  writeProgress: (branchId: BranchDocument["id"], value: string) => void;
  /** Removes one branch progress entry (SPEC C4.3-4). */
  clearProgress: (branchId: BranchDocument["id"]) => void;
  /** Writes the contacts hand-off JSON, overwriting any prior payload (SPEC C4.3-5). */
  writeHandoff: (value: string) => void;
  /** Removes the contacts hand-off entry (SPEC C4.3-5). */
  clearHandoff: () => void;
};

/**
 * Wraps the Web Storage API for calculator keys (SPEC C4.3-1).
 *
 * @param storage - Browser or test storage implementation.
 * @returns Adapter with no module-level `window` access.
 */
export function createCalculatorStorageAdapter(
  storage: Storage,
): CalculatorStorageAdapter {
  return {
    readProgress(branchId) {
      return storage.getItem(progressStorageKey(branchId));
    },
    writeProgress(branchId, value) {
      storage.setItem(progressStorageKey(branchId), value);
    },
    clearProgress(branchId) {
      storage.removeItem(progressStorageKey(branchId));
    },
    writeHandoff(value) {
      storage.setItem(CALC_HANDOFF_STORAGE_KEY, value);
    },
    clearHandoff() {
      storage.removeItem(CALC_HANDOFF_STORAGE_KEY);
    },
  };
}
