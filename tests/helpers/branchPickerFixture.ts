/**
 * @file BranchPicker organism test props.
 */

import { loadCalculatorHubPage } from "@/logic/calculator/loadCalculatorHubPage";
import type { BranchPicker } from "@/ui/components/organisms/calculator/BranchPicker";
import type { ComponentProps } from "react";

/** Props accepted by the BranchPicker organism. */
export type BranchPickerProps = ComponentProps<typeof BranchPicker>;

const noop = (): void => {};

/**
 * Default hub picker props without stored progress.
 *
 * @returns BranchPicker props.
 */
export function defaultPickerProps(): BranchPickerProps {
  const hub = loadCalculatorHubPage();
  return {
    page: hub.page,
    tariffVersion: hub.tariffVersion,
    onOpenBranch: noop,
  };
}
