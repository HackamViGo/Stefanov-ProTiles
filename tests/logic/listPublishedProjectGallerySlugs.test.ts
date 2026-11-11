/**
 * @file published slug list vs on-disk AVIF folders.
 */

import { describe, expect, it } from "vitest";
import { listProjectManifestSlugs } from "@/logic/projects/listProjectManifestSlugs";
import { listPublishedProjectGallerySlugs } from "@/logic/projects/listPublishedProjectGallerySlugs";

describe("listPublishedProjectGallerySlugs", () => {
  it("returns only slugs that have AVIF on disk", () => {
    const published = listPublishedProjectGallerySlugs();
    const registered = listProjectManifestSlugs();
    expect(published.every((slug) => registered.includes(slug))).toBe(true);
  });

  it("returns a non-empty list when demo gallery media is deployed", () => {
    const published = listPublishedProjectGallerySlugs();
    expect(published.length).toBeGreaterThanOrEqual(1);
    expect(published).toContain("monolithic-concrete");
  });
});
