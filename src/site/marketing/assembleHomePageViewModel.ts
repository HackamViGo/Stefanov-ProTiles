/**
 * @file UI-LOGIC-DATA.md — assembles parsed Data into the home view model.
 */

import { formatStepNumber } from "../shared/readContentJson";
import type {
  parseHomeData,
  parseNavigationData,
  parseProjectsData,
  parseServicesData,
  parseTestimonialsData,
  parseTrustData,
} from "./parseHomeData";

type HomeContentBundle = {
  navigation: ReturnType<typeof parseNavigationData>;
  trust: ReturnType<typeof parseTrustData>;
  services: ReturnType<typeof parseServicesData>;
  projects: ReturnType<typeof parseProjectsData>;
  testimonials: ReturnType<typeof parseTestimonialsData>;
  home: ReturnType<typeof parseHomeData>;
};

type ProjectCatalogItem = ReturnType<typeof parseProjectsData>["items"][number];
type ServiceCatalogItem = ReturnType<typeof parseServicesData>["items"][number];

function mapProjectItems(items: ProjectCatalogItem[]) {
  return items.map((item, index) => ({
    href: item.href,
    number: formatStepNumber(index),
    title: item.title,
    text: item.summary,
    photoSrc: item.photoSrc,
    photoAlt: item.photoAlt,
    ...(item.tall === true ? { tall: true as const } : {}),
  }));
}

function mapServiceItems(items: ServiceCatalogItem[]) {
  return items.map((item, index) => ({
    href: item.href,
    number: formatStepNumber(index),
    title: item.title,
    text: item.summary,
    photoSrc: item.photoSrc,
    photoAlt: item.photoAlt,
  }));
}

/**
 * Maps parsed Data into the props shape expected by the home template.
 * {@link formatStepNumber}
 *
 * @param currentPath - Active route for navigation highlighting.
 * @param content - Parsed home-related Data files.
 * @returns View model for the home template.
 */
export function assembleHomePageViewModel(
  currentPath: string,
  content: HomeContentBundle,
) {
  const year = new Date().getFullYear();
  return {
    header: {
      links: content.navigation.links,
      currentPath,
      contactLabel: content.navigation.contactLabel,
      contactHref: content.navigation.contactHref,
    },
    hero: content.home.hero,
    trust: {
      label: content.trust.sectionLabel,
      points: content.trust.points.map((point, index) => ({
        number: formatStepNumber(index),
        title: point.title,
        text: point.text,
      })),
    },
    services: {
      label: content.services.sectionLabel,
      title: content.services.title,
      text: content.services.lead,
      items: mapServiceItems(content.services.items),
    },
    process: {
      label: content.home.process.label,
      title: content.home.process.title,
      text: content.home.process.text,
      photoSrc: content.home.process.photoSrc,
      photoAlt: content.home.process.photoAlt,
      moreHref: content.home.process.moreHref,
      moreLabel: content.home.process.moreLabel,
      steps: content.home.process.steps.map((step, index) => ({
        number: formatStepNumber(index),
        title: step.title,
        text: step.text,
      })),
    },
    finalCta: content.home.finalCta,
    projects: {
      label: content.projects.sectionLabel,
      title: content.projects.title,
      empty: content.projects.emptyMessage,
      items: mapProjectItems(content.projects.items),
    },
    testimonials: {
      label: content.testimonials.sectionLabel,
      title: content.testimonials.title,
      items: content.testimonials.items,
    },
    footer: {
      sentence: content.home.footer.sentence,
      year: `© ${String(year)} ${content.home.footer.companyName}`,
    },
  };
}
