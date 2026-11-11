/**
 * @file buildProjectsGalleryViewModel mapping behavior.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { buildProjectsGalleryViewModel } from "@/logic/projects/buildProjectsGalleryViewModel";
import { parseProjectsManifest } from "@/logic/projects/parseProjectsManifest";
import * as listProjectGalleryImagesModule from "@/logic/shared/listProjectGalleryImages";

const manifest = parseProjectsManifest({
  chrome: {
    backLabel: "Back",
    closeLightboxLabel: "Close",
    prevImageLabel: "Prev",
    nextImageLabel: "Next",
  },
  projects: [
    {
      id: "col-01",
      slug: "fixture-slug",
      title: "Fixture",
      subtitle: "Demo row",
      coverAlt: "Cover alt text",
    },
  ],
});

const discovered = [
  {
    id: "cover",
    src: "/media/projects/fixture-slug/cover.avif",
    alt: "cover",
    width: 1200,
    height: 900,
  },
  {
    id: "frame-01",
    src: "/media/projects/fixture-slug/frame-01.avif",
    alt: "frame-01",
    width: 800,
    height: 1200,
  },
  {
    id: "frame-02",
    src: "/media/projects/fixture-slug/frame-02.avif",
    alt: "frame-02",
    width: 1600,
    height: 900,
  },
];

describe("buildProjectsGalleryViewModel", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("maps manifest rows to collections and drops cover from masonry frames", () => {
    vi.spyOn(
      listProjectGalleryImagesModule,
      "listProjectGalleryImages",
    ).mockReturnValue(discovered);

    const vm = buildProjectsGalleryViewModel(manifest, "fixture-slug");
    expect(vm.initialOpenSlug).toBe("fixture-slug");
    expect(vm.collections).toHaveLength(1);
    const collection = vm.collections[0];
    expect(collection?.coverImage.src).toContain("cover.avif");
    expect(collection?.images.map((img) => img.id)).toEqual([
      "frame-01",
      "frame-02",
    ]);
    expect(collection?.previewImages[0]?.id).toBe("frame-01");
    expect(collection?.previewImages[1]?.id).toBe("frame-02");
  });

  it("omits slugs with no on-disk AVIF folder", () => {
    vi.spyOn(
      listProjectGalleryImagesModule,
      "listProjectGalleryImages",
    ).mockReturnValue([]);

    const vm = buildProjectsGalleryViewModel(manifest);
    expect(vm.collections).toEqual([]);
  });
});
