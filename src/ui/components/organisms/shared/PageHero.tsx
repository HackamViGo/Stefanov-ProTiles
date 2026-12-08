/**
 * @file inner-page title band (not the home Hero).
 */

import type { ReactElement, ReactNode } from "react";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";

/**
 * Renders the shared inner-page hero block.
 *
 * @param props - Title, optional eyebrow or lead copy, and optional compact band.
 * @returns Standard interior page hero; compact shows title only with less height.
 */
export function PageHero(props: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  compact?: boolean;
}): ReactElement {
  const sectionClass =
    props.compact === true ? "page-hero page-hero--compact" : "page-hero";
  return (
    <section className={sectionClass}>
      <Container>
        <SectionHeading
          level={1}
          {...(props.compact === true || props.eyebrow === undefined
            ? {}
            : { eyebrow: props.eyebrow })}
          title={props.title}
        >
          {props.compact === true ? null : (props.children ?? null)}
        </SectionHeading>
      </Container>
    </section>
  );
}
