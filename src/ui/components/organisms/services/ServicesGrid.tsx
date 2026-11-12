/**
 * @file a row of service cards.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";
import { ServiceCardsGrid } from "../../molecules/ServiceCard";

type ServiceItem = {
  href: string;
  number: string;
  title: string;
  text: string;
  photoSrc: string;
  photoAlt: string;
};

/**
 * Renders the services section or the services page card grid.
 *
 * @param props - Optional heading (home) or cards-only (services page).
 * @returns Grid of service cards for home or services listing.
 */
export function ServicesGrid(
  props:
    | {
        variant: "home";
        id: string;
        label: string;
        title: string;
        text: string;
        items: ServiceItem[];
      }
    | {
        variant: "page";
        items: ServiceItem[];
      },
): ReactElement {
  if (props.variant === "page") {
    return (
      <section className="section">
        <Container>
          <ServiceCardsGrid items={props.items} />
        </Container>
      </section>
    );
  }

  return (
    <section className="section" id={props.id}>
      <Container>
        <SectionHeading eyebrow={props.label} title={props.title}>
          {props.text}
        </SectionHeading>
        <ServiceCardsGrid items={props.items} />
      </Container>
    </section>
  );
}
