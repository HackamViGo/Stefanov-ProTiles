/**
 * @file UI-LOGIC-DATA.md — services page body grid.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { ServiceCardsGrid } from "../../molecules/ServiceCard";

/**
 * Renders the services card grid section.
 *
 * @param props - Service card items.
 * @returns The services page body organism.
 */
export function ServicesPageBody(props: {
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
    <section className="section">
      <Container>
        <ServiceCardsGrid items={props.items} />
      </Container>
    </section>
  );
}
