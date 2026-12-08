/**
 * @file layout for a route that is not rebuilt yet.
 */

import type { ReactElement } from "react";
import type { PageHeroViewModel } from "@/contracts/site/pageHero";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges the placeholder hero.
 *
 * @param props - Hero copy from Logic.
 */
export function ComingSoonTemplate(props: PageHeroViewModel): ReactElement {
  return (
    <PageHero eyebrow={props.eyebrow} title={props.title}>
      {props.lead}
    </PageHero>
  );
}
