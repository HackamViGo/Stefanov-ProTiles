/**
 * @file calculator branch and answer view-model types (SPEC §3–5).
 */

import { z } from "zod";

import type { EXTERIOR_PATHS } from "./branchSchema";
import type {
  branchDocumentSchema,
  branchEscapeSchema,
  branchGroupSchema,
  branchOptionSchema,
  branchStepSchema,
} from "./branchSchema";

/** Parsed branch flow document. */
export type BranchDocument = z.infer<typeof branchDocumentSchema>;

/** One wizard step from branch JSON. */
export type BranchStep = z.infer<typeof branchStepSchema>;

/** Option group within a step. */
export type BranchGroup = z.infer<typeof branchGroupSchema>;

/** Selectable option on a group. */
export type BranchOption = z.infer<typeof branchOptionSchema>;

/** Escape control on a step. */
export type BranchEscape = z.infer<typeof branchEscapeSchema>;

/** Zod schema for one step's answers in progress snapshots. */
export const stepAnswersSchema = z
  .object({
    selected: z.record(z.string(), z.array(z.string())),
    quantities: z.record(z.string(), z.number().positive()),
    measures: z.record(z.string(), z.number().positive()),
    escapeId: z.string().min(1).optional(),
    prompts: z.record(z.string(), z.enum(["yes", "no"])).optional(),
    /** Option ids whose quantity is an unedited `prefillFrom` copy (SPEC C4.5-8). */
    prefilled: z.array(z.string()).optional(),
  })
  .strict();

/** Answers for one step (draft or committed). */
export type StepAnswers = z.infer<typeof stepAnswersSchema>;

/** Exterior path token from step-1 picks (`tiles`, `raised`, `stone`). */
export type ExteriorPath = (typeof EXTERIOR_PATHS)[number];

/** Committed answers keyed by step id. */
export type CommittedAnswers = Record<string, StepAnswers>;
