/**
 * @file DESIGN-SYSTEM.md — shared call-to-action banner for home and pricing.
 */

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";

/**
 * Renders a section CTA or an inline pricing CTA panel.
 *
 * @param props - Copy and actions for either home or price-list placement.
 * @returns The CTA banner organism.
 */
export function CtaBanner(
  props:
    | {
        variant: "section";
        id?: string;
        label: string;
        title: string;
        text: string;
        primaryLabel: string;
        primaryHref: string;
        secondaryLabel: string;
        secondaryHref: string;
      }
    | {
        variant: "panel";
        title: string;
        text: string;
        buttonLabel: string;
        buttonHref: string;
      },
): ReactElement {
  if (props.variant === "panel") {
    return (
      <div className="cta-panel price-catalog-cta">
        <div>
          <h2>{props.title}</h2>
          <p>{props.text}</p>
        </div>
        <Button href={props.buttonHref} variant="primary" isCta>
          {props.buttonLabel}
        </Button>
      </div>
    );
  }

  return (
    <section className="section" id={props.id}>
      <Container className="cta-panel">
        <div>
          <span className="eyebrow">{props.label}</span>
          <h2>{props.title}</h2>
          <p>{props.text}</p>
        </div>
        <div className="cta-panel__actions">
          <Button href={props.primaryHref} isCta>
            {props.primaryLabel}
          </Button>
          <Button href={props.secondaryHref} variant="secondary">
            {props.secondaryLabel}
          </Button>
        </div>
      </Container>
    </section>
  );
}
