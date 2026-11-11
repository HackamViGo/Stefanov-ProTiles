/**
 * @file client wiring for the three-layer projects gallery.
 */
"use client";

import type { CSSProperties, ReactElement } from "react";
import { useCallback, useEffect, useMemo } from "react";
import { MotionConfig } from "motion/react";
import type { ProjectsGalleryViewModel } from "@/contracts/projects/projectsGallery";
import type { ProjectsGalleryChromeViewModel } from "@/contracts/projects/projectsPage";
import { useProjectGalleryAccordion } from "@/ui/hooks/projects/useProjectGalleryAccordion";
import { useProjectGalleryRoute } from "@/ui/hooks/projects/useProjectGalleryRoute";
import { useProjectPhotoLightbox } from "@/ui/hooks/projects/useProjectPhotoLightbox";
import { useProjectGalleryImagePreload } from "@/ui/hooks/projects/useProjectGalleryImagePreload";
import { ProjectGalleryAccordion } from "../../molecules/projects/ProjectGalleryAccordion";
import { ProjectMasonryOverlay } from "../../molecules/projects/ProjectMasonryOverlay";
import { ProjectPhotoLightbox } from "../../molecules/projects/ProjectPhotoLightbox";
import { PROJECT_GALLERY_ACCORDION_DURATION_S } from "@/ui/hooks/projects/projectsGalleryMotion";

/**
 * Client subtree: L1 accordion, L2 masonry, L3 lightbox.
 *
 * @param props - Gallery view model and overlay chrome copy.
 */
export function ProjectsGalleryWorkspace(props: {
  gallery: ProjectsGalleryViewModel;
  chrome: ProjectsGalleryChromeViewModel;
}): ReactElement {
  const initialId =
    props.gallery.collections.find(
      (entry) => entry.slug === props.gallery.initialOpenSlug,
    )?.id ?? null;
  const accordion = useProjectGalleryAccordion(initialId);
  useProjectGalleryImagePreload(
    props.gallery.collections,
    accordion.previewId,
    accordion.selectedId,
  );
  useProjectGalleryRoute({
    collections: props.gallery.collections,
    initialOpenSlug: props.gallery.initialOpenSlug ?? null,
    selectedId: accordion.selectedId,
    setSelectedIdAction: accordion.setSelectedId,
    closeSelectionAction: accordion.closeSelection,
  });
  const activeCollection = useMemo(
    () =>
      props.gallery.collections.find(
        (entry) => entry.id === accordion.selectedId,
      ) ?? null,
    [accordion.selectedId, props.gallery.collections],
  );
  const lightbox = useProjectPhotoLightbox(
    activeCollection?.images ?? [],
    accordion.selectedId !== null,
    accordion.closeSelection,
  );

  const closeCollection = useCallback(() => {
    lightbox.close();
    accordion.closeSelection();
  }, [accordion, lightbox]);

  const lightboxImage = activeCollection !== null ? lightbox.activeImage : null;

  useEffect(() => {
    const locked = accordion.selectedId !== null;
    document.documentElement.classList.toggle(
      "projects-gallery--scroll-lock",
      locked,
    );
    return () => {
      document.documentElement.classList.remove(
        "projects-gallery--scroll-lock",
      );
    };
  }, [accordion.selectedId]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        className="projects-gallery section"
        style={
          {
            "--pg-accordion-duration": `${String(PROJECT_GALLERY_ACCORDION_DURATION_S)}s`,
          } as CSSProperties
        }
      >
        <ProjectGalleryAccordion
          collections={props.gallery.collections}
          previewId={accordion.previewId}
          handlers={accordion.handlers}
        />
        <ProjectMasonryOverlay
          collection={activeCollection}
          layoutSessionKey={accordion.selectionSessionKey}
          backLabel={props.chrome.backLabel}
          onBackAction={closeCollection}
          onOpenImageAction={lightbox.openAt}
        />
        <ProjectPhotoLightbox
          image={lightboxImage}
          closeLabel={props.chrome.closeLightboxLabel}
          prevLabel={props.chrome.prevImageLabel}
          nextLabel={props.chrome.nextImageLabel}
          onCloseAction={lightbox.close}
          onPrevAction={lightbox.goPrev}
          onNextAction={lightbox.goNext}
        />
      </section>
    </MotionConfig>
  );
}
