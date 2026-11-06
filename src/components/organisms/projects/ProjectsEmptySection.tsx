/**
 * @file projects empty-state section organism.
 */

import type { ReactElement, ReactNode } from "react";
import { Container } from "../../atoms/Container";
import { EmptyState } from "../../molecules/EmptyState";

/**
 * Renders the projects empty note inside a contained section.
 *
 * @param props - Empty-state message content.
 */
export function ProjectsEmptySection(props: {
  children: ReactNode;
}): ReactElement {
  return (
    <section className="section">
      <Container>
        <EmptyState>{props.children}</EmptyState>
      </Container>
    </section>
  );
}
