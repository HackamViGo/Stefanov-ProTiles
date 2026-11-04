/**
 * @file UI-LOGIC-DATA.md — assembles parsed Data into the home view model.
 */

import type { HomePageViewModel } from "../../contracts/homePage";
import { formatStepNumber } from "../shared/readContentJson";
import { mapProjectItems, mapServiceItems } from "./mapCatalogItems";
import type {
  parseHomeData,
  parseProjectsData,
  parseServicesData,
  parseTestimonialsData,
  parseTrustData,
} from "./parseHomeData";

type HomeContentBundle = {
  trust: ReturnType<typeof parseTrustData>;
  services: ReturnType<typeof parseServicesData>;
  projects: ReturnType<typeof parseProjectsData>;
  testimonials: ReturnType<typeof parseTestimonialsData>;
  home: ReturnType<typeof parseHomeData>;
};

/**
 * Maps parsed Data into the props shape expected by the home template.
 * {@link formatStepNumber} {@link mapServiceItems} {@link mapProjectItems}
 *
 * @param content - Parsed home-related Data files.
 * @returns View model for the home template body.
 */
export function assembleHomePageViewModel(
  content: HomeContentBundle,
): HomePageViewModel {
  return {
    hero: { ...content.home.hero, id: "nachalo" },
    trust: {
      label: content.trust.sectionLabel,
      points: content.trust.points.map((point, index) => ({
        number: formatStepNumber(index),
        title: point.title,
        text: point.text,
      })),
    },
    services: {
      id: "uslugi",
      label: content.services.sectionLabel,
      title: content.services.title,
      text: content.services.lead,
      items: mapServiceItems(content.services.items),
    },
    process: {
      id: "protses",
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
    finalCta: { ...content.home.finalCta, id: "kontakti-cta" },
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
  };
}
