/**
 * @file UI-LOGIC-DATA.md — privacy policy body copy.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";

/**
 * Renders the privacy policy paragraphs.
 *
 * @param props - Policy paragraphs from Data.
 * @returns The privacy page body organism.
 */
export function PrivacyPolicyPageBody(props: {
  paragraphs: string[];
}): ReactElement {
  return (
    <section className="section">
      <Container>
        {props.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </Container>
    </section>
  );
}
