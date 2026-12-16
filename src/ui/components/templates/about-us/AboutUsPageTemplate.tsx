/**
 * @file about-us page layout.
 */

import type { ReactElement } from "react";
import type { AboutUsPageViewModel } from "@/contracts/about-us/aboutUsPage";
import { AboutUsStory } from "../../organisms/about-us/AboutUsStory";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges the about-us hero and story column.
 *
 * @param props - About-us page view model from Logic.
 */
export function AboutUsPageTemplate(props: AboutUsPageViewModel): ReactElement {
  const { hero, ...story } = props;
  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        {...(hero.brand === undefined ? {} : { brand: hero.brand })}
      />
      <AboutUsStory {...story} />
    </>
  );
}
