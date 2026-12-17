/**
 * @file arranges the home organisms. Slots are filled by the page.
 */

import type { ReactElement } from "react";
import type { HomePageViewModel } from "@/contracts/home/homePage";
import { JsonLdScript } from "../../atoms/JsonLdScript";
import { Hero } from "../../organisms/home/Hero";
import { ProcessSection } from "../../organisms/home/ProcessSection";
import { ProjectsReviews } from "../../organisms/home/ProjectsReviews";
import { TrustStrip } from "../../organisms/home/TrustStrip";
import { ServicesGrid } from "../../organisms/services/ServicesGrid";
import { CtaBanner } from "../../organisms/home/CtaBanner";

/**
 * Arranges the home page sections (shell is in the layout).
 *
 * @param props - Home page view model from Logic, plus the JSON-LD data.
 */
export function HomePageTemplate(
  props: HomePageViewModel & { jsonLd: Record<string, unknown> },
): ReactElement {
  return (
    <>
      <JsonLdScript data={props.jsonLd} />
      <Hero {...props.hero} />
      <TrustStrip {...props.trust} />
      <ServicesGrid variant="home" {...props.services} />
      <ProcessSection {...props.process} />
      <CtaBanner variant="section" {...props.finalCta} />
      <ProjectsReviews projects={props.projects} reviews={props.reviews} />
    </>
  );
}
