/**
 * @file gate: check-logic-layout script expectations.
 */

import { describe, expect, it } from "vitest";

import { assertLogicLayout } from "../../scripts/check-logic-layout";

describe("check-logic-layout", () => {
  it("accepts the migrated logic tree", () => {
    expect(() => {
      assertLogicLayout();
    }).not.toThrow();
  });
});
