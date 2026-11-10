/**
 * @file arranges the home organisms. Slots are filled by the page.
 */

import type { ReactElement } from "react";
import type { HomePageViewModel } from "@/contracts/home/homePage";
import { Hero } from "../../organisms/home/Hero";
import { ProcessSection } from "../../organisms/home/ProcessSection";
import { ProjectGallery } from "../../organisms/home/ProjectGallery";
import { Testimonials } from "../../organisms/home/Testimonials";
import { TrustStrip } from "../../organisms/home/TrustStrip";
import { ServicesGrid } from "../../organisms/services/ServicesGrid";
import { CtaBanner } from "../../organisms/home/CtaBanner";

/**
 * Arranges the home page sections (shell is in the layout).
 *
 * @param props - Home page view model from Logic.
 */
export function HomePageTemplate(props: HomePageViewModel): ReactElement {
  return (
    <>
      <Hero {...props.hero} />
      <TrustStrip {...props.trust} />
      <ServicesGrid variant="home" {...props.services} />
      <ProcessSection {...props.process} />
      <CtaBanner variant="section" {...props.finalCta} />
      <ProjectGallery {...props.projects} />
      <Testimonials {...props.testimonials} />
    </>
  );
}
