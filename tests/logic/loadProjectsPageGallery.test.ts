/**
 * @file loadProjectsPage gallery smoke.
 */

import { describe, expect, it } from "vitest";
import {
  loadProjectsPage,
  loadProjectsPageForSlug,
} from "@/logic/projects/loadProjectsPage";
import {
  listProjectManifestSlugs,
  listPublishedProjectGallerySlugs,
} from "@/logic/projects/projectsManifestSlugs";

describe("loadProjectsPage gallery", () => {
  it("loads manifest chrome and gallery shell", () => {
    const page = loadProjectsPage();
    expect(page.galleryChrome.backLabel.length).toBeGreaterThan(0);
    expect(page.emptyMessage.length).toBeGreaterThan(0);
    expect(page.gallery.collections.length).toBeGreaterThanOrEqual(0);
    expect(page.gallery.initialOpenSlug).toBeNull();
  });

  it("excludes cover.avif from masonry frame lists when media is present", () => {
    const page = loadProjectsPage();
    if (page.gallery.collections.length === 0) {
      return;
    }
    for (const collection of page.gallery.collections) {
      expect(collection.images.length).toBeGreaterThanOrEqual(1);
      expect(
        collection.images.every((img) => !img.src.endsWith("/cover.avif")),
      ).toBe(true);
    }
  });

  it("passes through initialOpenSlug", () => {
    const page = loadProjectsPage("monolithic-concrete");
    expect(page.gallery.initialOpenSlug).toBe("monolithic-concrete");
  });

  it("exposes manifest slugs for route registration", () => {
    expect(listProjectManifestSlugs()).toContain("monolithic-concrete");
  });

  it("loadProjectsPageForSlug returns undefined for unknown slug", () => {
    expect(loadProjectsPageForSlug("not-a-real-project-slug")).toBeUndefined();
  });

  it("loadProjectsPageForSlug returns a page when slug is published", () => {
    const published = listPublishedProjectGallerySlugs();
    const [slug] = published;
    if (slug === undefined) {
      expect(listProjectManifestSlugs()).toContain("monolithic-concrete");
      expect(loadProjectsPageForSlug("monolithic-concrete")).toBeUndefined();
      expect(published).toEqual([]);
      return;
    }
    const page = loadProjectsPageForSlug(slug);
    expect(page).toBeDefined();
    expect(page?.gallery.initialOpenSlug).toBe(slug);
    expect(page?.gallery.collections.some((entry) => entry.slug === slug)).toBe(
      true,
    );
  });
});
