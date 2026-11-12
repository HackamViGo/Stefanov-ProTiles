/**
 * @file `/services/<slug>` layout.
 */

import type { ReactElement } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { ServiceDetailBody } from "../../organisms/services/ServiceDetailBody";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges chrome and long-form service copy.
 *
 * @param props - Service detail view model from Logic.
 */
export function ServiceDetailPageTemplate(
  props: ServiceDetailPageViewModel,
): ReactElement {
  const { chrome, intro, sections, cta, storyImageSrc, storyImageAlt } = props;
  return (
    <>
      <PageHero eyebrow={chrome.eyebrow} title={chrome.title} />
      <ServiceDetailBody
        intro={intro}
        sections={sections}
        cta={cta}
        storyImageSrc={storyImageSrc}
        storyImageAlt={storyImageAlt}
      />
    </>
  );
}
