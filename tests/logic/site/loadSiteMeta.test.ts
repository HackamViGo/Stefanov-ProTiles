/**
 * @file loadSiteMeta and loadDocumentTitle loaders.
 */

import { describe, expect, it } from "vitest";
import {
  loadDocumentTitle,
  loadSiteMeta,
} from "../../../src/logic/site/loadSiteMeta";

describe("loadSiteMeta", () => {
  it("loadDocumentTitle returns a title for calculator slug", () => {
    expect(loadDocumentTitle("calculator")).toBe(
      loadSiteMeta().documentTitles.calculator,
    );
    expect(loadDocumentTitle("calculator").trim().length).toBeGreaterThan(0);
  });
});
