/**
 * @file calculator hand-off storage contract (SPEC §9.2, C7-5).
 */

import { z } from "zod";

/** Branch ids shared by calculator JSON and hand-off payloads (SPEC C2-6). */
export const CALC_BRANCH_IDS = [
  "bathroom",
  "interior",
  "exterior",
  "staircase",
] as const;

/** Contacts `serviceCategories` values written on Hook click (SPEC C9.2-3). */
const HANDOFF_SERVICE_VALUES = [
  "bathroom",
  "interior",
  "exterior",
  "stairs",
] as const;

/** localStorage key for the contacts hand-off payload (SPEC C9.2-4). */
export const CALC_HANDOFF_STORAGE_KEY = "calc:handoff";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Progress and hand-off TTL: seven days from last write (SPEC C4.3-2). */
const CALC_STORAGE_TTL_MS = 7 * DAY_MS;

const handoffLineSchema = z
  .object({
    label: z.string().min(1),
    note: z.string().optional(),
    amount: z.string().optional(),
    badge: z.string().optional(),
  })
  .strict();

const handoffTotalSchema = z
  .object({
    label: z.string().min(1),
    value: z.string().min(1),
  })
  .strict();

export const handoffFinalBgSchema = z
  .object({
    titleBg: z.string().min(1),
    offerTitleBg: z.string().min(1),
    includedGroupBg: z.string().min(1),
    afterVisitGroupBg: z.string().min(1),
    totalLabelBg: z.string().min(1),
    disclaimerBg: z.string().min(1),
    eyebrowBg: z.string().min(1),
  })
  .strict();

const handoffPayloadSchema = z
  .object({
    version: z.literal(1),
    savedAt: z.number().int().positive(),
    tariffVersion: z.string().min(1),
    branch: z.enum(CALC_BRANCH_IDS),
    lines: z.array(handoffLineSchema),
    total: handoffTotalSchema,
    service: z.enum(HANDOFF_SERVICE_VALUES),
    finalBg: handoffFinalBgSchema,
  })
  .strict();

/** Parsed hand-off payload written on Hook click (SPEC C9.2-3). */
export type HandoffPayload = z.infer<typeof handoffPayloadSchema>;

/**
 * Whether a saved timestamp is still inside the seven-day window.
 *
 * @param savedAt - Epoch milliseconds at last write.
 * @param nowMs - Current epoch milliseconds.
 * @returns True when the entry is treated as present.
 */
export function isWithinCalcStorageTtl(
  savedAt: number,
  nowMs: number,
): boolean {
  if (savedAt > nowMs) {
    return false;
  }
  return nowMs - savedAt <= CALC_STORAGE_TTL_MS;
}

/**
 * Validates an unknown stored hand-off value (SPEC C9.2-3).
 *
 * @param raw - JSON value from storage.
 * @returns Parsed payload, or undefined when shape is invalid.
 */
export function validateHandoffPayload(
  raw: unknown,
): HandoffPayload | undefined {
  const parsed = handoffPayloadSchema.safeParse(raw);
  return parsed.success ? parsed.data : undefined;
}

/**
 * Whether a stored hand-off is fresh (SPEC C4.3-2, K4-1).
 *
 * @param payload - Validated hand-off payload.
 * @param nowMs - Current epoch milliseconds.
 * @returns True when contacts may prefill from the payload.
 */
export function isHandoffFresh(
  payload: HandoffPayload,
  nowMs: number,
): boolean {
  return isWithinCalcStorageTtl(payload.savedAt, nowMs);
}
