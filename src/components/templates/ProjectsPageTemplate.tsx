/**
 * @file UI-LOGIC-DATA.md — projects page layout.
 */

import type { ReactElement } from "react";
import { Container } from "../atoms/Container";
import { EmptyState } from "../molecules/EmptyState";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the projects page hero and empty note.
 *
 * @param props - Hero copy and empty-state message.
 * @returns The projects page template.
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
      <section className="section">
        <Container>
          <EmptyState>{props.emptyMessage}</EmptyState>
        </Container>
      </section>
    </>
  );
}
