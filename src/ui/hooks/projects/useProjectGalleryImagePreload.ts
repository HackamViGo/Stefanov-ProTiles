/**
 * @file preloads the first N gallery images when a strip is previewed or open.
 */

"use client";

import { useEffect } from "react";
import type { ProjectGalleryCollection } from "@/contracts/projects/projectsGallery";

const PRELOAD_LIMIT = 6;

/**
 * Warms image cache for the active or previewed collection (plan §3.3).
 *
 * @param collections - Loaded gallery collections.
 * @param previewId - L1 preview collection id.
 * @param selectedId - L2 open collection id.
 */
export function useProjectGalleryImagePreload(
  collections: ProjectGalleryCollection[],
  previewId: string | null,
  selectedId: string | null,
): void {
  useEffect(() => {
    const targetId = selectedId ?? previewId;
    if (!targetId) return;
    const collection = collections.find((entry) => entry.id === targetId);
    if (!collection) return;

    const sources = [
      collection.coverImage.src,
      ...collection.images.map((image) => image.src),
    ].slice(0, PRELOAD_LIMIT);

    for (const src of sources) {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    }
  }, [collections, previewId, selectedId]);
}
