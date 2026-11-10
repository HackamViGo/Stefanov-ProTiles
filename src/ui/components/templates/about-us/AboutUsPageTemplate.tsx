/**
 * @file about-us page layout.
 */

import type { ReactElement } from "react";
import type { AboutUsPageViewModel } from "@/contracts/about-us/aboutUsPage";
import { PageHero } from "../../organisms/shared/PageHero";
import { ProseSection } from "../../organisms/shared/ProseSection";

/**
 * Arranges the about-us page hero and articles.
 *
 * @param props - About-us page view model from Logic.
 */
export function AboutUsPageTemplate(props: AboutUsPageViewModel): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ProseSection sections={props.sections} />
    </>
  );
}
