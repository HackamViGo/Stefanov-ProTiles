/**
 * @file calculator branch and answer view-model types (SPEC §3–5).
 */

import type { z } from "zod";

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

/** Answers for one step (draft or committed). */
export type StepAnswers = {
  /** groupId to selected option ids. */
  selected: Record<string, string[]>;
  /** optionId to positive quantity. */
  quantities: Record<string, number>;
  /** measureId to registered measureValue from choices. */
  measures: Record<string, number>;
  /** Active escape id on this step, if any. */
  escapeId?: string;
};

/** Exterior path token from step-1 picks (`tiles`, `raised`, `stone`). */
export type ExteriorPath = (typeof EXTERIOR_PATHS)[number];

/** Committed answers keyed by step id. */
export type CommittedAnswers = Record<string, StepAnswers>;
