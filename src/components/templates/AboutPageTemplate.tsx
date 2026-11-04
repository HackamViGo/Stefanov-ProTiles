/**
 * @file UI-LOGIC-DATA.md — about page layout.
 */

import type { ReactElement } from "react";
import type { AboutPageViewModel } from "../../contracts/marketingPages";
import { PageHero } from "../organisms/shared/PageHero";
import { ProseSection } from "../organisms/shared/ProseSection";

/**
 * Arranges the about page hero and articles.
 */
export function AboutPageTemplate(props: AboutPageViewModel): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ProseSection sections={props.sections} />
    </>
  );
}
