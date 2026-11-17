/**
 * @file a masonry of project cards, or a note when the list is empty.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";
import { Panel } from "../../atoms/Panel";
import {
  ServiceCardsGrid,
  type ServiceCardItem,
} from "../../molecules/ServiceCard";

/**
 * Renders the project preview.
 *
 * @param props - Heading, empty note, and cards.
 * @returns Featured project cards linking to the gallery route.
 */
export function ProjectGallery(props: {
  label: string;
  title: string;
  empty: string;
  items: ServiceCardItem[];
}): ReactElement {
  return (
    <section className="section" aria-labelledby="projects-heading">
      <Container>
        <SectionHeading
          eyebrow={props.label}
          title={props.title}
          titleId="projects-heading"
        />
        {props.items.length === 0 ? (
          <Panel>{props.empty}</Panel>
        ) : (
          <ServiceCardsGrid items={props.items} />
        )}
      </Container>
    </section>
  );
}
