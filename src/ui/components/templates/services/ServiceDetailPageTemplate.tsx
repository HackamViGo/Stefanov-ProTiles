/**
 * @file `/services/<slug>` layout.
 */

import type { ReactElement } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { ServiceDetailClassicBody } from "../../organisms/services/ServiceDetailClassicBody";
import { ServiceDetailZigzagBody } from "../../organisms/services/ServiceDetailZigzagBody";
import { ServiceDetailEnding } from "../../organisms/services/ServiceDetailEnding";
import { StairsScrollReveal } from "../../organisms/services/StairsScrollReveal";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges chrome and long-form service copy.
 *
 * @param props - Service detail view model from Logic.
 */
export function ServiceDetailPageTemplate(
  props: ServiceDetailPageViewModel,
): ReactElement {
  const { chrome, slug, stairsReveal, cta, actions, ...body } = props;
  const stairsAsideVisual =
    stairsReveal !== undefined ? (
      <StairsScrollReveal reveal={stairsReveal} />
    ) : undefined;
  return (
    <>
      <PageHero eyebrow={chrome.eyebrow} title={chrome.title} />
      {body.zigzag !== undefined ? (
        <ServiceDetailZigzagBody key={slug} {...body} />
      ) : (
        <ServiceDetailClassicBody
          key={slug}
          {...body}
          asideVisual={stairsAsideVisual}
        />
      )}
      <ServiceDetailEnding cta={cta} actions={actions} />
    </>
  );
}
