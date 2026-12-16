/**
 * @file service detail loader: the dev-only note.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { loadServiceDetailPage } from "../../../src/logic/services/loadServiceDetailPage";

describe("loadServiceDetailPage devNote", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // design: service-pages — Code
  it("carries the note under next dev", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(loadServiceDetailPage("interior").devNote).toContain("БЕЛЕЖКА");
  });

  // design: service-pages — Code
  it("drops the note in test and production", () => {
    for (const mode of ["test", "production"]) {
      vi.stubEnv("NODE_ENV", mode);
      expect("devNote" in loadServiceDetailPage("interior")).toBe(false);
    }
  });
});
