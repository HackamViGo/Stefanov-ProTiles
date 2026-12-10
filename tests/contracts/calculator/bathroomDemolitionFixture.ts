/**
 * @file shared bathroom demolition step fixture for contract tests.
 */

import type { BranchStep } from "@/contracts/calculator/types";

import { loadBathroomBranch } from "../../content/loadCalculatorContent";

/**
 * Loads the bathroom demolition step with its first group, the walls option and the escape.
 *
 * @returns the demolition step, its first group, the `demolishWalls` option and the escape.
 * @throws {Error} when the step, group, option or escape is missing from the bathroom branch.
 */
export function bathroomDemolitionStepFixture(): {
  step: BranchStep;
  group: BranchStep["groups"][number];
  walls: BranchStep["groups"][number]["options"][number];
  escape: NonNullable<BranchStep["escape"]>;
} {
  const branch = loadBathroomBranch();
  const step = branch.steps.find((entry) => entry.id === "demolition");
  const group = step?.groups[0];
  const walls = group?.options.find((option) => option.id === "demolishWalls");
  const escape = step?.escape;
  if (
    step === undefined ||
    group === undefined ||
    walls === undefined ||
    escape === undefined
  ) {
    throw new Error("missing bathroom demolition fixture");
  }
  return { step, group, walls, escape };
}
