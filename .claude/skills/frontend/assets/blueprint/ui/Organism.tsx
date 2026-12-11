// Organism (section) — Test: atoms + molecules + hooks; no other organisms (ARCHITECTURE.md).
// SOURCE: src/ui/components/organisms/shared/PageHero.tsx — inner-page title band.
import type { ReactElement, ReactNode } from "react";
import { EXAMPLE_SectionHeading } from "./Molecule";

export function EXAMPLE_PageHero(props: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}): ReactElement {
  return (
    <section className="page-hero">
      <div className="container">
        <EXAMPLE_SectionHeading
          level={1}
          eyebrow={props.eyebrow}
          title={props.title}
        >
          {props.children ?? null}
        </EXAMPLE_SectionHeading>
      </div>
    </section>
  );
}
