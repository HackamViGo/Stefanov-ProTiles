/**
 * @file gate: app/layout.tsx stays shell-only (ADR-0003).
 */

import { describe, expect, it } from "vitest";

import { assertLayoutShell } from "../../scripts/check-layout-shell";

describe("layout shell contract", () => {
  it("passes check-layout-shell on the live layout", () => {
    expect(() => {
      assertLayoutShell();
    }).not.toThrow();
  });
});
