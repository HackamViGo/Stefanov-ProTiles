/**
 * @file browser localStorage adapter factory for calculator hooks (SPEC C4.3).
 */

import {
  createCalculatorStorageAdapter,
  type CalculatorStorageAdapter,
} from "@/contracts/calculator/persistence";

const serverNoopStorage: Storage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  length: 0,
  clear: () => {},
  key: () => null,
};

/**
 * Web Storage adapter for progress and hand-off keys (SPEC C4.3-2, C9.2-4).
 *
 * @returns localStorage adapter in the browser; in-memory noop during SSR.
 */
export function createCalculatorStorage(): CalculatorStorageAdapter {
  if (typeof window === "undefined") {
    return createCalculatorStorageAdapter(serverNoopStorage);
  }
  return createCalculatorStorageAdapter(window.localStorage);
}
