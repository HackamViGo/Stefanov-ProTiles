/**
 * @file `/services/<slug>` layout.
 */

import type { ReactElement } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { ServiceDetailBody } from "../../organisms/services/ServiceDetailBody";
import { ServiceDetailEnding } from "../../organisms/services/ServiceDetailEnding";
import { ServiceRevealAnimation } from "../../organisms/services/ServiceRevealAnimation";
import { PageHero } from "../../organisms/shared/PageHero";

/**
 * Arranges chrome and long-form service copy.
 *
 * @param props - Service detail view model from Logic.
 */
export function ServiceDetailPageTemplate(
  props: ServiceDetailPageViewModel,
): ReactElement {
  const { chrome, slug, cta, actions, intro, sections, bands, devNote } = props;
  const revealVisual = bands.find(
    (band) => band.visual?.kind === "reveal",
  )?.visual;
  const revealSlot =
    revealVisual?.kind === "reveal" ? (
      <ServiceRevealAnimation reveal={revealVisual.reveal} />
    ) : undefined;
  return (
    <>
      <PageHero eyebrow={chrome.eyebrow} title={chrome.title} />
      <ServiceDetailBody
        key={slug}
        intro={intro}
        sections={sections}
        bands={bands}
        revealSlot={revealSlot}
        {...(devNote === undefined ? {} : { devNote })}
      />
      <ServiceDetailEnding cta={cta} actions={actions} />
    </>
  );
}
