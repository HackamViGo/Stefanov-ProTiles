/**
 * @file DESIGN-SYSTEM.md — arranges the home organisms. Slots are filled by the page.
 */

import type { ReactElement } from "react";
import { Hero } from "../organisms/home/Hero";
import { ProcessSection } from "../organisms/home/ProcessSection";
import { ProjectGallery } from "../organisms/home/ProjectGallery";
import { Testimonials } from "../organisms/home/Testimonials";
import { TrustStrip } from "../organisms/home/TrustStrip";
import { ServicesGrid } from "../organisms/services/ServicesGrid";
import { CtaBanner } from "../organisms/shared/CtaBanner";
import type { HomePageTemplateProps } from "../organisms/home/HomePageTemplateProps";

/**
 * Arranges the home page sections (shell is in the layout).
 *
 * @param props - Live copy and photos for every section.
 * @returns The home template body.
 */
export function HomePageTemplate(props: HomePageTemplateProps): ReactElement {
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
