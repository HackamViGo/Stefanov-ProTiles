/**
 * @file UI-LOGIC-DATA.md — calculator stub page layout.
 */

import type { ReactElement } from "react";
import { Container } from "../atoms/Container";
import { EmptyState } from "../molecules/EmptyState";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the calculator stub hero and coming-soon note.
 *
 * @param props - Hero copy and coming-soon label from Logic.
 * @returns The calculator page template.
 */
export function CalculatorPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  comingSoon: string;
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <section className="section">
        <Container>
          <EmptyState>{props.comingSoon}</EmptyState>
        </Container>
      </section>
    </>
  );
}
