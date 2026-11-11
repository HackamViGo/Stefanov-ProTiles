/**
 * @file one masonry tile in L2.
 */
"use client";

import type { ReactElement } from "react";
import Image from "next/image";
import type { ProjectGalleryImage } from "@/contracts/projects/projectsGallery";

/**
 * Clickable masonry image tile.
 *
 * @param props - Image metadata and open handler.
 */
export function ProjectMasonryTile(props: {
  image: ProjectGalleryImage;
  onOpenAction: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      className="projects-gallery__tile"
      onClick={props.onOpenAction}
    >
      <Image
        src={props.image.src}
        alt={props.image.alt}
        width={props.image.width}
        height={props.image.height}
        sizes="(max-width: 48rem) 100vw, 33vw"
        className="h-auto w-full"
      />
    </button>
  );
}
