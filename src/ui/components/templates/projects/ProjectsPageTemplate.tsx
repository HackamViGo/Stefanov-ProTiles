/**
 * @file projects page layout.
 */

import type { ReactElement } from "react";
import type { ProjectsPageViewModel } from "@/contracts/projects/projectsPage";
import { PageHero } from "../../organisms/shared/PageHero";
import { ProjectsEmptySection } from "../../organisms/projects/ProjectsEmptySection";

/**
 * Arranges the projects page hero and empty note.
 *
 * @param props - Projects page view model from Logic.
 */
export function ProjectsPageTemplate(
  props: ProjectsPageViewModel,
): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ProjectsEmptySection>{props.emptyMessage}</ProjectsEmptySection>
    </>
  );
}
