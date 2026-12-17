/**
 * @file service detail loader: the dev-only note.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  listServiceDetailStaticParams,
  loadServiceDetailMetadataFromRoute,
  loadServiceDetailPage,
} from "../../../src/logic/services/loadServiceDetailPage";
import { buildServiceDetailMetadata } from "../../../src/logic/site/buildRouteMetadata";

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

describe("listServiceDetailStaticParams", () => {
  // spec: C15-2
  it("returns the Bulgarian URL segments, not the internal slugs", () => {
    expect(listServiceDetailStaticParams()).toEqual([
      { slug: "banya" },
      { slug: "vatreshni" },
      { slug: "vanshni" },
      { slug: "stalbishta" },
    ]);
  });
});

describe("loadServiceDetailMetadataFromRoute", () => {
  // spec: C15-2
  it("gives each URL segment the metadata of its internal slug", async () => {
    const pairs = [
      ["banya", "bathroom"],
      ["vatreshni", "interior"],
      ["vanshni", "exterior"],
      ["stalbishta", "stairs"],
    ] as const;
    for (const [segment, slug] of pairs) {
      const metadata = await loadServiceDetailMetadataFromRoute({
        params: Promise.resolve({ slug: segment }),
      });
      expect(metadata).toEqual(buildServiceDetailMetadata(slug));
    }
  });

  // spec: C15-2
  it("returns no title for an internal slug used as a segment", async () => {
    const metadata = await loadServiceDetailMetadataFromRoute({
      params: Promise.resolve({ slug: "bathroom" }),
    });
    expect(metadata).toEqual({});
  });
});
