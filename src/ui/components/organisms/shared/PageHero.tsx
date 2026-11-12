/**
 * @file inner-page title band (not the home Hero).
 */

import type { ReactElement, ReactNode } from "react";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";

/**
 * Renders the shared inner-page hero block.
 *
 * @param props - Eyebrow, title, and lead copy.
 * @returns Standard interior page hero with eyebrow and title.
 */
export function PageHero(props: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <section className="page-hero">
      <Container>
        <SectionHeading level={1} eyebrow={props.eyebrow} title={props.title}>
          {props.children ?? null}
        </SectionHeading>
      </Container>
    </section>
  );
}
