/**
 * @file UI-LOGIC-DATA.md — prose articles or paragraph blocks for inner pages.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";

/**
 * Renders a prose section with titled articles or plain paragraphs.
 *
 * @param props - Either article sections or a paragraph list.
 * @returns The prose section organism.
 */
export function ProseSection(
  props:
    | {
        sections: { id: string; title: string; paragraphs: string[] }[];
      }
    | {
        paragraphs: string[];
      },
): ReactElement {
  return (
    <section className="section">
      <Container>
        {"sections" in props
          ? props.sections.map((section) => (
              <article key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id}>{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </article>
            ))
          : props.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
      </Container>
    </section>
  );
}
