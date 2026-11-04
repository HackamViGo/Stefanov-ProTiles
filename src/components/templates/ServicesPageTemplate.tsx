/**
 * @file UI-LOGIC-DATA.md — services page layout.
 */

import type { ReactElement } from "react";
import { PageHero } from "../organisms/shared/PageHero";
import { ServicesGrid } from "../organisms/services/ServicesGrid";

/**
 * Arranges the services page hero and card grid.
 *
 * @param props - Hero copy and service cards.
 * @returns The services page template.
 */
export function ServicesPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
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
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ServicesGrid variant="page" items={props.items} />
    </>
  );
}
