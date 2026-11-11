/**
 * @file single L1 accordion strip with shared layoutId shell.
 */
"use client";

import type { ReactElement } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import type { ProjectGalleryCollection } from "@/contracts/projects/projectsGallery";
import type { ProjectGalleryAccordionHandlers } from "@/ui/hooks/projects/useProjectGalleryAccordion";
import { PROJECT_GALLERY_TWEEN } from "@/ui/hooks/projects/projectsGalleryMotion";
import { ProjectGalleryDepthHint } from "./ProjectGalleryDepthHint";

/**
 * One vertical project strip in the L1 rail.
 *
 * @param props - Collection row, preview flags, and interaction handlers.
 */
export function ProjectAccordionStrip(props: {
  collection: ProjectGalleryCollection;
  index: number;
  isPreview: boolean;
  hasAnyPreview: boolean;
  handlers: ProjectGalleryAccordionHandlers;
}): ReactElement {
  const { collection, index, isPreview, hasAnyPreview, handlers } = props;
  const flexGrow = !hasAnyPreview ? 1 : isPreview ? 3.5 : 0.65;
  const formattedIndex = String(index + 1).padStart(2, "0");

  return (
    <motion.button
      type="button"
      layoutId={`project-shell-${collection.id}`}
      animate={{ flexGrow }}
      transition={PROJECT_GALLERY_TWEEN}
      className="projects-gallery__strip"
      aria-expanded={isPreview}
      onPointerDown={(event) => {
        handlers.onPointerDown(event.pointerType);
      }}
      onMouseEnter={() => {
        handlers.onMouseEnter(collection.id);
      }}
      onMouseLeave={() => {
        handlers.onMouseLeave();
      }}
      onFocus={() => {
        handlers.onFocus(collection.id);
      }}
      onBlur={() => {
        handlers.onBlur();
      }}
      onClick={() => {
        handlers.onClick(collection.id);
      }}
    >
      <motion.div
        className="projects-gallery__strip-media"
        initial={false}
        animate={{ scale: isPreview ? 1 : 1.05 }}
        transition={PROJECT_GALLERY_TWEEN}
      >
        <Image
          src={collection.coverImage.src}
          alt={collection.coverImage.alt}
          fill
          sizes="(max-width: 48rem) 45vw, 28vw"
          className="object-cover"
          priority={index < 2}
        />
      </motion.div>
      <ProjectGalleryDepthHint
        frameCount={collection.images.length}
        previewImages={collection.previewImages}
        isVisible={isPreview}
      />
      <div className="projects-gallery__strip-scrim" aria-hidden="true" />
      {isPreview ? (
        <div className="projects-gallery__strip-meta">
          <div className="projects-gallery__strip-index">{formattedIndex}</div>
          <motion.h2
            layout="position"
            className="projects-gallery__strip-title"
          >
            {collection.title}
          </motion.h2>
          <p className="projects-gallery__strip-subtitle">
            {collection.subtitle}
          </p>
        </div>
      ) : (
        <span className="projects-gallery__strip-title--rest">
          {collection.title}
        </span>
      )}
    </motion.button>
  );
}
