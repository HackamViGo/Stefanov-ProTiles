/**
 * @file three trust points in a row.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";

/**
 * Renders the trust row.
 *
 * @param props - Accessible heading and three points.
 * @returns Three trust points strip below the hero.
 */
export function TrustStrip(props: {
  label: string;
  points: { number: string; title: string; lines: [string, string] }[];
}): ReactElement {
  return (
    <section className="trust-strip" aria-label={props.label}>
      <Container className="trust-grid">
        {props.points.map((point, index) => (
          <div className="trust-point" key={point.title}>
            <span>0{index + 1}</span>
            <div>
              <strong>{point.title}</strong>
              <p>
                {point.lines.map((line) => (
                  <span className="trust-point__line" key={line}>
                    {line}
                  </span>
                ))}
              </p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
