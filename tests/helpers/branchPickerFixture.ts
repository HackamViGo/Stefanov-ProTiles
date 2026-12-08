/**
 * @file BranchPicker organism test props.
 */

import { createCalculatorStorageAdapter } from "@/contracts/calculator/persistence";
import { loadCalculatorHubPage } from "@/logic/calculator/loadCalculatorHubPage";
import type { BranchPicker } from "@/ui/components/organisms/calculator/BranchPicker";
import type { ComponentProps } from "react";

/** Props accepted by the BranchPicker organism. */
export type BranchPickerProps = ComponentProps<typeof BranchPicker>;

const noop = (): void => {};

/**
 * Empty in-memory storage for hub picker tests.
 *
 * @returns Calculator storage adapter.
 */
function emptyPickerStorage(): ReturnType<
  typeof createCalculatorStorageAdapter
> {
  return createCalculatorStorageAdapter({
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
    length: 0,
    clear: () => {},
    key: () => null,
  });
}

/**
 * Default hub picker props without stored progress.
 *
 * @returns BranchPicker props.
 */
export function defaultPickerProps(): BranchPickerProps {
  const hub = loadCalculatorHubPage();
  return {
    page: hub.page,
    storage: emptyPickerStorage(),
    tariffVersion: hub.tariffVersion,
    onOpenBranch: noop,
  };
}
