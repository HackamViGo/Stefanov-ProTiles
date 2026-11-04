/**
 * @file DESIGN-SYSTEM.md — arranges the home organisms. Slots are filled by the page.
 */

import type { ReactElement } from "react";
import { FinalCta } from "../organisms/FinalCta";
import { Hero } from "../organisms/Hero";
import { ProcessSection } from "../organisms/ProcessSection";
import { ProjectGallery } from "../organisms/ProjectGallery";
import { ServicesGrid } from "../organisms/ServicesGrid";
import { SiteFooter } from "../organisms/SiteFooter";
import { SiteHeader } from "../organisms/SiteHeader";
import { Testimonials } from "../organisms/Testimonials";
import { TrustStrip } from "../organisms/TrustStrip";

/**
 * Arranges the home page from header to footer.
 *
 * @param props - Live copy and photos for every section.
 * @returns The home template.
 */
export function HomeTemplate(props: {
  header: {
    links: { href: string; label: string }[];
    currentPath: string;
    contactLabel: string;
    contactHref: string;
  };
  hero: {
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
  footer: {
    sentence: string;
    year: string;
  };
}): ReactElement {
  return (
    <>
      <SiteHeader
        links={props.header.links}
        currentPath={props.header.currentPath}
        contactLabel={props.header.contactLabel}
        contactHref={props.header.contactHref}
      />
      <main id="main">
        <Hero {...props.hero} />
        <TrustStrip {...props.trust} />
        <ServicesGrid {...props.services} />
        <ProcessSection {...props.process} />
        <FinalCta {...props.finalCta} />
        <ProjectGallery {...props.projects} />
        <Testimonials {...props.testimonials} />
      </main>
      <SiteFooter
        sentence={props.footer.sentence}
        links={props.header.links}
        year={props.footer.year}
      />
    </>
  );
}
