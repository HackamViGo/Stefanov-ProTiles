/**
 * @file narrow parallax plates on L1 strip preview (not full-bleed duplicates).
 */
"use client";

import type { ReactElement } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import type { ProjectGalleryImage } from "@/contracts/projects/projectsGallery";
import { PROJECT_GALLERY_TWEEN } from "@/ui/hooks/projects/projectsGalleryMotion";

/**
 * Depth hint: two thin edge plates and a frame count badge on strip preview.
 *
 * @param props - Preview plates, visibility, and masonry frame count.
 */
export function ProjectGalleryDepthHint(props: {
  frameCount: number;
  previewImages: [ProjectGalleryImage, ProjectGalleryImage];
  isVisible: boolean;
}): ReactElement {
  const { previewImages, isVisible, frameCount } = props;
  return (
    <div className="projects-gallery__depth" aria-hidden="true">
      <motion.div
        className="projects-gallery__depth-plate projects-gallery__depth-plate--one"
        initial={false}
        animate={{
          x: isVisible ? -8 : 0,
          opacity: isVisible ? 0.85 : 0,
        }}
        transition={PROJECT_GALLERY_TWEEN}
      >
        <Image
          src={previewImages[0].src}
          alt=""
          fill
          sizes="32px"
          className="object-cover"
        />
      </motion.div>
      <motion.div
        className="projects-gallery__depth-plate projects-gallery__depth-plate--two"
        initial={false}
        animate={{
          x: isVisible ? -16 : 0,
          opacity: isVisible ? 0.65 : 0,
        }}
        transition={PROJECT_GALLERY_TWEEN}
      >
        <Image
          src={previewImages[1].src}
          alt=""
          fill
          sizes="32px"
          className="object-cover"
        />
      </motion.div>
      <motion.div
        className="projects-gallery__depth-badge"
        initial={false}
        animate={{
          opacity: isVisible ? 1 : 0,
          y: isVisible ? 0 : 8,
        }}
        transition={PROJECT_GALLERY_TWEEN}
      >
        <span
          className="projects-gallery__depth-badge-bracket"
          aria-hidden="true"
        >
          [
        </span>
        <span className="projects-gallery__depth-badge-count">
          {frameCount}
        </span>
        <span
          className="projects-gallery__depth-badge-bracket"
          aria-hidden="true"
        >
          ]
        </span>
      </motion.div>
    </div>
  );
}
