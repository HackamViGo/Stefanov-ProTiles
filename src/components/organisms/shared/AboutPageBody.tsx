/**
 * @file UI-LOGIC-DATA.md — about page articles.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";

/**
 * Renders the about page article sections.
 *
 * @param props - Article blocks from Data.
 * @returns The about page body organism.
 */
export function AboutPageBody(props: {
  sections: { id: string; title: string; paragraphs: string[] }[];
}): ReactElement {
  return (
    <section className="section">
      <Container>
        {props.sections.map((section) => (
          <article key={section.id} aria-labelledby={section.id}>
            <h2 id={section.id}>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </article>
        ))}
      </Container>
    </section>
  );
}
