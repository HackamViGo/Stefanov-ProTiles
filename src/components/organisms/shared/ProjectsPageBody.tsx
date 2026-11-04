/**
 * @file UI-LOGIC-DATA.md — projects page empty state.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { Panel } from "../../atoms/Panel";

/**
 * Renders the projects empty note section.
 *
 * @param props - Empty-state message.
 * @returns The projects page body organism.
 */
export function ProjectsPageBody(props: {
  emptyMessage: string;
}): ReactElement {
  return (
    <section className="section">
      <Container>
        <Panel>{props.emptyMessage}</Panel>
      </Container>
    </section>
  );
}
