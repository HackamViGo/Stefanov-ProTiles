/**
 * @file listProjectGalleryImages discovery behavior.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { listProjectGalleryImages } from "@/logic/shared/listProjectGalleryImages";

const MINIMAL_AVIF = Buffer.from([
  0x00, 0x00, 0x00, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66,
]);

describe("listProjectGalleryImages", () => {
  it("returns sorted avif files and ignores junk", () => {
    const root = mkdtempSync(join(tmpdir(), "pg-media-"));
    const slugDir = join(root, "media", "projects", "example-slug");
    mkdirSync(slugDir, { recursive: true });
    writeFileSync(join(slugDir, "b-frame.avif"), MINIMAL_AVIF);
    writeFileSync(join(slugDir, "a-frame.avif"), MINIMAL_AVIF);
    writeFileSync(join(slugDir, "notes.txt"), "skip");
    const result = listProjectGalleryImages("example-slug", root);
    expect(result.map((entry) => entry.id)).toEqual(["a-frame", "b-frame"]);
    expect(result[0]?.src).toBe("/media/projects/example-slug/a-frame.avif");
  });

  it("returns empty list for missing folder", () => {
    const root = mkdtempSync(join(tmpdir(), "pg-media-empty-"));
    mkdirSync(join(root, "media", "projects"), { recursive: true });
    expect(listProjectGalleryImages("missing", root)).toEqual([]);
  });
});
