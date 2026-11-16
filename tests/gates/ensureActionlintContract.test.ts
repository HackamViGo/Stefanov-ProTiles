/**
 * @file Pins actionlint version and sha256 constants (no "latest").
 */

import { describe, expect, it } from "vitest";
import {
  ACTIONLINT_SHA256,
  ACTIONLINT_VERSION,
} from "../../scripts/tools/ensure-actionlint";

describe("ensure-actionlint contract", () => {
  it("pins a concrete version and 64-char sha256", () => {
    expect(ACTIONLINT_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(ACTIONLINT_SHA256).toMatch(/^[a-f0-9]{64}$/);
    expect(ACTIONLINT_VERSION).not.toBe("latest");
  });
});
