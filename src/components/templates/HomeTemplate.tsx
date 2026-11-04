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

/**
 * Arranges the home page sections (shell is in the layout).
 *
 * @param props - Live copy and photos for every section.
 * @returns The home template body.
 */
export function HomeTemplate(props: {
  hero: {
    id: string;
    label: string;
    titleLead: string;
    titleItalic: string;
    text: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    chip: string;
    photoSrc: string;
    photoAlt: string;
  };
  trust: {
    label: string;
    points: { number: string; title: string; text: string }[];
  };
  services: {
    id: string;
    label: string;
    title: string;
    text: string;
    items: {
      href: string;
      number: string;
      title: string;
      text: string;
      photoSrc: string;
      photoAlt: string;
    }[];
  };
  process: {
    id: string;
    label: string;
    title: string;
    text: string;
    photoSrc: string;
    photoAlt: string;
    moreHref?: string;
    moreLabel?: string;
    steps: { number: string; title: string; text: string }[];
  };
  finalCta: {
    id: string;
    label: string;
    title: string;
    text: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  projects: {
    label: string;
    title: string;
    empty: string;
    items: {
      href: string;
      number: string;
      title: string;
      text: string;
      photoSrc: string;
      photoAlt: string;
      tall?: boolean;
    }[];
  };
  testimonials: {
    label: string;
    title: string;
    items: { quote: string; source: string }[];
  };
}): ReactElement {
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
