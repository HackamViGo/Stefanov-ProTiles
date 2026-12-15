/**
 * @file inner-page title band (not the home Hero).
 */

import type { ReactElement, ReactNode } from "react";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";

/**
 * Renders the shared inner-page hero block.
 *
 * @param props - Title, optional eyebrow, and optional lead copy.
 * @returns Standard interior page hero; band density follows the viewport via CSS.
 */
export function PageHero(props: {
  eyebrow?: string;
  title: string;
  brand?: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <section className="page-hero">
      <Container>
        <SectionHeading
          level={1}
          {...(props.eyebrow === undefined ? {} : { eyebrow: props.eyebrow })}
          {...(props.brand === undefined ? {} : { brand: props.brand })}
          title={props.title}
        >
          {props.children ?? null}
        </SectionHeading>
      </Container>
    </section>
  );
}
