/**
 * @file lightbox state for the projects gallery.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProjectGalleryImage } from "@/contracts/projects/projectsGallery";
import {
  getNextLightboxIndex,
  getPrevLightboxIndex,
  resolveEscapeAction,
} from "./projectsGalleryStateMath";

/**
 * Cyclic lightbox over one collection's images.
 *
 * @param images - Frames for the active collection.
 * @param collectionOpen - Whether L2 is visible.
 * @param closeCollection - Closes L2 when Escape resolves to collection.
 * @returns Lightbox index state and navigation actions.
 */
export function useProjectPhotoLightbox(
  images: ProjectGalleryImage[],
  collectionOpen: boolean,
  closeCollection: () => void,
) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const openAt = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const close = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? 0 : getNextLightboxIndex(current, images.length),
    );
  }, [images.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? 0 : getPrevLightboxIndex(current, images.length),
    );
  }, [images.length]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const action = resolveEscapeAction({
          lightboxActive: activeIndex !== null,
          collectionOpen,
        });
        if (action === "close-lightbox") {
          event.preventDefault();
          close();
        } else if (action === "close-collection") {
          event.preventDefault();
          closeCollection();
        }
        return;
      }
      if (activeIndex === null) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, collectionOpen, close, closeCollection, goNext, goPrev]);

  return {
    activeIndex,
    openAt,
    close,
    goNext,
    goPrev,
    activeImage: activeIndex !== null ? (images[activeIndex] ?? null) : null,
  };
}
