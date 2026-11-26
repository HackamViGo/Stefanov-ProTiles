/**
 * @file loadSiteMeta and loadDocumentTitle loaders.
 */

import { describe, expect, it } from "vitest";
import {
  buildProjectSlugDocumentMetadata,
  buildRootLayoutMetadata,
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

  it("buildProjectSlugDocumentMetadata uses projects title", () => {
    expect(buildProjectSlugDocumentMetadata()).toEqual({
      title: loadDocumentTitle("projects"),
    });
  });

  it("buildRootLayoutMetadata sets default title template and description", () => {
    const meta = loadSiteMeta();
    const root = buildRootLayoutMetadata();
    expect(root.description).toBe(meta.description);
    expect(root.title).toEqual({
      default: meta.siteName,
      template: `%s${meta.titleSeparator}${meta.siteName}`,
    });
  });
});
