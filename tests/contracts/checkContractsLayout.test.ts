/**
 * @file gate: check-contracts-layout script expectations.
 */

import { describe, expect, it } from "vitest";

import { assertContractsLayout } from "../../scripts/check-contracts-layout";

describe("check-contracts-layout", () => {
  it("accepts the migrated contracts tree", () => {
    expect(() => {
      assertContractsLayout();
    }).not.toThrow();
  });
});
