/**
 * @file DESIGN-SYSTEM.md — a row of service cards.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";
import { ServiceCardsGrid } from "../../molecules/ServiceCard";

/**
 * Renders the services section.
 *
 * @param props - Heading and cards.
 * @returns The services organism.
 */
export function ServicesGrid(props: {
  label: string;
  title: string;
  text: string;
  items: {
    href: string;
    number: string;
    title: string;
    text: string;
    photoSrc: string;
    photoAlt: string;
  }[];
}): ReactElement {
  return (
    <section className="section" id="uslugi">
      <Container>
        <SectionHeading eyebrow={props.label} title={props.title}>
          {props.text}
        </SectionHeading>
        <ServiceCardsGrid items={props.items} />
      </Container>
    </section>
  );
}
