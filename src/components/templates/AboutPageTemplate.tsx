/**
 * @file UI-LOGIC-DATA.md — about page layout.
 */

import type { ReactElement } from "react";
import { AboutPageBody } from "../organisms/shared/AboutPageBody";
import { PageHero } from "../organisms/shared/PageHero";

/**
 * Arranges the about page hero and articles.
 *
 * @param props - Hero copy and article sections.
 * @returns The about page template.
 */
export function AboutPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  sections: { id: string; title: string; paragraphs: string[] }[];
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <AboutPageBody sections={props.sections} />
    </>
  );
}
