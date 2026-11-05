/**
 * @file DESIGN-SYSTEM.md — a carousel of testimonial cards.
 */
"use client";

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";

/**
 * Renders placeholder testimonial cards.
 *
 * @param props - Heading and slides.
 * @returns The testimonials organism.
 */
export function Testimonials(props: {
  label: string;
  title: string;
  items: { quote: string; source: string }[];
}): ReactElement {
  return (
    <section className="section" aria-labelledby="testimonials-heading">
      <Container>
        <SectionHeading
          eyebrow={props.label}
          title={props.title}
          titleId="testimonials-heading"
        />
        <div className="services-grid">
          {props.items.map((item) => (
            <article key={item.source} className="muted-note">
              <p>{item.quote}</p>
              <p>{item.source}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
