/**
 * @file closed set of calculator branch ids (shared guards).
 */

import type { BranchId } from "./flow";

/** All public calculator branches. */
export const BRANCH_IDS = [
  "bathroom",
  "interior",
  "exterior",
  "staircase",
] as const satisfies readonly BranchId[];

/**
 * Narrows a string to {@link BranchId} when it is a known branch.
 *
 * @param value - Candidate branch id.
 * @returns Whether value is a calculator branch id.
 */
export function isBranchId(value: string): value is BranchId {
  return (BRANCH_IDS as readonly string[]).includes(value);
}
