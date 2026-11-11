/**
 * @file L3 photo lightbox over masonry.
 */
"use client";

import type { ReactElement } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { ProjectGalleryImage } from "@/contracts/projects/projectsGallery";
import { ProjectGalleryIcon } from "../../atoms/ProjectGalleryIcon";
import { PROJECT_GALLERY_TWEEN } from "@/ui/hooks/projects/projectsGalleryMotion";

/**
 * Modal lightbox with prev/next controls.
 *
 * @param props - Active image, chrome labels, and navigation handlers.
 */
export function ProjectPhotoLightbox(props: {
  image: ProjectGalleryImage | null;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
  onCloseAction: () => void;
  onPrevAction: () => void;
  onNextAction: () => void;
}): ReactElement {
  return (
    <AnimatePresence>
      {props.image ? (
        <motion.div
          key="pg-lightbox"
          role="dialog"
          aria-modal="true"
          className="projects-gallery__lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={PROJECT_GALLERY_TWEEN}
        >
          <header className="projects-gallery__lightbox-toolbar">
            <button
              type="button"
              className="projects-gallery__icon-btn"
              onClick={props.onCloseAction}
            >
              <ProjectGalleryIcon kind="close" />
              <span>{props.closeLabel}</span>
            </button>
            <div className="projects-gallery__lightbox-nav">
              <button
                type="button"
                className="projects-gallery__icon-btn"
                onClick={props.onPrevAction}
                aria-label={props.prevLabel}
              >
                <ProjectGalleryIcon kind="prev" />
              </button>
              <button
                type="button"
                className="projects-gallery__icon-btn"
                onClick={props.onNextAction}
                aria-label={props.nextLabel}
              >
                <ProjectGalleryIcon kind="next" />
              </button>
            </div>
          </header>
          <div className="projects-gallery__lightbox-stage">
            <div
              className="projects-gallery__lightbox-stage-backdrop"
              aria-hidden="true"
            >
              <Image
                src={props.image.src}
                alt=""
                fill
                sizes="100vw"
                className="projects-gallery__lightbox-stage-backdrop-img"
                priority
              />
            </div>
            <figure className="projects-gallery__lightbox-stage-figure">
              <Image
                src={props.image.src}
                alt={props.image.alt}
                width={props.image.width}
                height={props.image.height}
                sizes="100vw"
                className="projects-gallery__lightbox-photo"
                priority
              />
            </figure>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
