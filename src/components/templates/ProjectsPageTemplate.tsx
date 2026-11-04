/**
 * @file UI-LOGIC-DATA.md — projects page layout.
 */

import type { ReactElement } from "react";
import { PageHero } from "../organisms/shared/PageHero";
import { ProjectsEmptySection } from "../organisms/projects/ProjectsEmptySection";

/**
 * Arranges the projects page hero and empty note.
 */
export function ProjectsPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  emptyMessage: string;
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ProjectsEmptySection>{props.emptyMessage}</ProjectsEmptySection>
    </>
  );
}
