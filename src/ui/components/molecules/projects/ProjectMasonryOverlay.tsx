/**
 * @file L2 masonry overlay with shared layoutId shell.
 */
"use client";

import type { ReactElement } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ProjectGalleryCollection } from "@/contracts/projects/projectsGallery";
import { ProjectGalleryIcon } from "../../atoms/ProjectGalleryIcon";
import { PROJECT_GALLERY_TWEEN } from "@/ui/hooks/projects/projectsGalleryMotion";
import { ProjectMasonryTile } from "./ProjectMasonryTile";

/**
 * Full-screen masonry layer for one collection.
 *
 * @param props - Active collection and overlay callbacks.
 */
export function ProjectMasonryOverlay(props: {
  collection: ProjectGalleryCollection | null;
  layoutSessionKey: string | null;
  backLabel: string;
  onBackAction: () => void;
  onOpenImageAction: (index: number) => void;
}): ReactElement {
  const { collection } = props;
  const shellKey =
    collection && props.layoutSessionKey
      ? props.layoutSessionKey
      : collection?.id;
  return (
    <AnimatePresence>
      {collection && shellKey ? (
        <>
          <motion.div
            key="pg-masonry-backdrop"
            className="projects-gallery__overlay-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
          />
          <motion.section
            key={`pg-masonry-shell-${shellKey}`}
            layoutId={`project-shell-${collection.id}`}
            transition={PROJECT_GALLERY_TWEEN}
            className="projects-gallery__overlay"
            aria-label={collection.title}
          >
            <div className="projects-gallery__overlay-scroll">
              <header className="projects-gallery__overlay-header">
                <div>
                  <p className="projects-gallery__overlay-subtitle">
                    {collection.subtitle}
                  </p>
                  <h1 className="projects-gallery__overlay-title">
                    {collection.title}
                  </h1>
                </div>
                <button
                  type="button"
                  className="projects-gallery__icon-btn"
                  onClick={props.onBackAction}
                >
                  <ProjectGalleryIcon kind="back" />
                  <span>{props.backLabel}</span>
                </button>
              </header>
              <motion.div
                className="projects-gallery__masonry"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={PROJECT_GALLERY_TWEEN}
              >
                {collection.images.map((image, index) => (
                  <ProjectMasonryTile
                    key={image.id}
                    image={image}
                    onOpenAction={() => {
                      props.onOpenImageAction(index);
                    }}
                  />
                ))}
              </motion.div>
            </div>
          </motion.section>
        </>
      ) : null}
    </AnimatePresence>
  );
}
