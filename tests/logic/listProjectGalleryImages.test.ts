/**
 * @file listProjectGalleryImages discovery behavior.
 */

import { describe, expect, it } from "vitest";

import { listProjectGalleryImages } from "@/logic/shared/listProjectGalleryImages";

import { createTempRepo, writeRepoFile } from "../helpers/tempRepo";

const MINIMAL_AVIF = Buffer.from([
  0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66,
]);

describe("listProjectGalleryImages", () => {
  it("returns sorted avif files and ignores junk", () => {
    const root = createTempRepo("pg-media-");
    const mediaPrefix = "media/projects/example-slug";
    writeRepoFile(root, `${mediaPrefix}/b-frame.avif`, MINIMAL_AVIF);
    writeRepoFile(root, `${mediaPrefix}/a-frame.avif`, MINIMAL_AVIF);
    writeRepoFile(root, `${mediaPrefix}/notes.txt`, "skip");
    const result = listProjectGalleryImages("example-slug", root);
    expect(result.map((entry) => entry.id)).toEqual(["a-frame", "b-frame"]);
    expect(result[0]?.src).toBe("/media/projects/example-slug/a-frame.avif");
  });

  it("returns empty list for missing folder", () => {
    const root = createTempRepo("pg-media-empty-");
    writeRepoFile(root, "media/projects/.gitkeep", "");
    expect(listProjectGalleryImages("missing", root)).toEqual([]);
  });
});
