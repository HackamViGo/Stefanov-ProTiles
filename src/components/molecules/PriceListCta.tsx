/**
 * @file DESIGN-SYSTEM.md — calculator call-to-action on the price list.
 */

import type { ReactElement } from "react";
import { Button } from "../atoms/Button";

/**
 * Renders the mid-page or footer calculator CTA panel.
 *
 * @param props - Heading, text, and button.
 * @returns The price list CTA organism.
 */
export function PriceListCta(props: {
  title: string;
  text: string;
  buttonLabel: string;
  buttonHref: string;
}): ReactElement {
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
