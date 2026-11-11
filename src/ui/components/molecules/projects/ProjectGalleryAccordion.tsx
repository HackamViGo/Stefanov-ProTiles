/**
 * @file horizontal L1 accordion rail.
 */
"use client";

import type { ReactElement } from "react";
import type { ProjectGalleryCollection } from "@/contracts/projects/projectsGallery";
import type { ProjectGalleryAccordionHandlers } from "@/ui/hooks/projects/useProjectGalleryAccordion";
import { ProjectAccordionStrip } from "./ProjectAccordionStrip";

/**
 * Renders all collection strips in the L1 rail.
 *
 * @param props - Collections, preview id, and shared handlers.
 */
export function ProjectGalleryAccordion(props: {
  collections: ProjectGalleryCollection[];
  previewId: string | null;
  handlers: ProjectGalleryAccordionHandlers;
}): ReactElement {
  const hasAnyPreview = props.previewId !== null;
  return (
    <div className="projects-gallery__rail" role="list">
      {props.collections.map((collection, index) => (
        <ProjectAccordionStrip
          key={collection.id}
          collection={collection}
          index={index}
          isPreview={props.previewId === collection.id}
          hasAnyPreview={hasAnyPreview}
          handlers={props.handlers}
        />
      ))}
    </div>
  );
}
