/**
 * @file guards against path traversal in Data reads.
 */

import { describe, expect, it } from "vitest";
import { readContentJson } from "../../../src/logic/shared/readContentJson";

describe("readContentJson security", () => {
  it("rejects paths that escape content/", () => {
    expect(() => readContentJson("content/../package.json")).toThrow(
      /must stay under content/,
    );
  });

  it("reads valid content paths", () => {
    const raw = readContentJson("content/site/site-meta.json");
    expect(typeof raw).toBe("object");
  });
});
