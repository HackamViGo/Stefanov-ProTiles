/**
 * @file slug hardening for gallery folder reads.
 */

import { describe, expect, it } from "vitest";
import { listProjectGalleryImages } from "../../../src/logic/shared/listProjectGalleryImages";

describe("listProjectGalleryImages security", () => {
  it("rejects traversal slug segments", () => {
    expect(() => listProjectGalleryImages("..")).toThrow(/Invalid project/);
    expect(() => listProjectGalleryImages("evil/path")).toThrow(
      /Invalid project/,
    );
  });
});
