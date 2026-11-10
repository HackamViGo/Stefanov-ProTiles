/**
 * @file services page layout.
 */

import type { ReactElement } from "react";
import type { ServicesPageViewModel } from "@/contracts/services/servicesPage";
import { PageHero } from "../../organisms/shared/PageHero";
import { ServicesGrid } from "../../organisms/services/ServicesGrid";

/**
 * Arranges the services page hero and card grid.
 *
 * @param props - Services page view model from Logic.
 */
export function ServicesPageTemplate(
  props: ServicesPageViewModel,
): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ServicesGrid variant="page" items={props.items} />
    </>
  );
}
