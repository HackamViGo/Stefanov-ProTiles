/**
 * @file projects page layout.
 */

import type { ReactElement } from "react";
import type { ProjectsPageViewModel } from "@/contracts/projects/projectsPage";
import { ProjectsEmptySection } from "../../organisms/projects/ProjectsEmptySection";
import { ProjectsGalleryWorkspace } from "../../organisms/projects/ProjectsGalleryWorkspace";

/**
 * Arranges the projects gallery workspace (no PageHero band; see plan § layout).
 *
 * @param props - Projects page view model from Logic.
 */
export function ProjectsPageTemplate(
  props: ProjectsPageViewModel,
): ReactElement {
  const hasCollections = props.gallery.collections.length > 0;
  return (
    <>
      {hasCollections ? (
        <ProjectsGalleryWorkspace
          gallery={props.gallery}
          chrome={props.galleryChrome}
        />
      ) : (
        <ProjectsEmptySection>{props.emptyMessage}</ProjectsEmptySection>
      )}
    </>
  );
}
