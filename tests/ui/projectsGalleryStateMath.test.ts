/**
 * @file pure gallery state and path helpers.
 */

import { describe, expect, it } from "vitest";
import {
  buildProjectGalleryPath,
  computeNextAccordionClickState,
  getNextLightboxIndex,
  getPrevLightboxIndex,
  parseProjectSlugFromPathname,
  resolveEscapeAction,
} from "@/ui/hooks/projects/projectsGalleryStateMath";

describe("computeNextAccordionClickState", () => {
  it("desktop click immediately selects collection", () => {
    const result = computeNextAccordionClickState({
      id: "mvp",
      isTouchDevice: false,
      currentPreviewId: null,
    });
    expect(result).toEqual({ previewId: "mvp", selectedId: "mvp" });
  });

  it("touch uses 2-tap: preview then open", () => {
    const firstTap = computeNextAccordionClickState({
      id: "mvp",
      isTouchDevice: true,
      currentPreviewId: null,
    });
    expect(firstTap).toEqual({ previewId: "mvp", selectedId: null });

    const secondTap = computeNextAccordionClickState({
      id: "mvp",
      isTouchDevice: true,
      currentPreviewId: "mvp",
    });
    expect(secondTap).toEqual({ previewId: "mvp", selectedId: "mvp" });
  });
});

describe("lightbox indices", () => {
  it("wraps cyclically", () => {
    expect(getNextLightboxIndex(0, 3)).toBe(1);
    expect(getNextLightboxIndex(2, 3)).toBe(0);
    expect(getPrevLightboxIndex(0, 3)).toBe(2);
    expect(getNextLightboxIndex(0, 0)).toBe(0);
  });
});

describe("resolveEscapeAction", () => {
  it("prefers lightbox then collection", () => {
    expect(
      resolveEscapeAction({ lightboxActive: true, collectionOpen: true }),
    ).toBe("close-lightbox");
    expect(
      resolveEscapeAction({ lightboxActive: false, collectionOpen: true }),
    ).toBe("close-collection");
    expect(
      resolveEscapeAction({ lightboxActive: false, collectionOpen: false }),
    ).toBe("none");
  });
});

describe("project gallery paths", () => {
  it("builds and parses /projects/<slug>", () => {
    expect(buildProjectGalleryPath(null)).toBe("/projects");
    expect(buildProjectGalleryPath("mvp")).toBe("/projects/mvp");
    expect(parseProjectSlugFromPathname("/projects")).toBeNull();
    expect(parseProjectSlugFromPathname("/projects/mvp")).toBe("mvp");
    expect(parseProjectSlugFromPathname("/projects/mvp/")).toBe("mvp");
    expect(parseProjectSlugFromPathname("/other")).toBeNull();
  });
});
