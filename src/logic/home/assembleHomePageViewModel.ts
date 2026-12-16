/**
 * @file assembles parsed Data into the home view model.
 */

import type { HomePageViewModel } from "../../contracts/home/homePage";
import { formatStepNumber } from "../shared/readContentJson";
import { mapProjectItems, mapServiceItems } from "../site/mapCatalogItems";
import type { parseServicesData } from "../services/parseServicesData";
import type {
  parseHomeData,
  parseProjectsData,
  parseTestimonialsData,
  parseTrustData,
} from "./parseHomeData";
import { selectVisibleReviews, type Deployment } from "./selectVisibleReviews";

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
 * @param deployment - Where the page renders; decides which reviews show.
 * @returns View model for the home template body.
 */
export function assembleHomePageViewModel(
  content: HomeContentBundle,
  deployment: Deployment,
): HomePageViewModel {
  return {
    hero: { ...content.home.hero, id: "home" },
    trust: {
      label: content.trust.sectionLabel,
      points: content.trust.points.map((point, index) => ({
        number: formatStepNumber(index),
        title: point.title,
        lines: point.lines,
      })),
    },
    services: {
      id: "services",
      label: content.services.sectionLabel,
      title: content.services.title,
      text: content.services.lead,
      items: mapServiceItems(content.services.items),
    },
    process: {
      id: "process",
      label: content.home.process.label,
      title: content.home.process.title,
      text: content.home.process.text,
      photoSrc: content.home.process.photoSrc,
      photoAlt: content.home.process.photoAlt,
      moreHref: content.home.process.moreHref,
      moreLabel: content.home.process.moreLabel,
      steps: content.home.process.steps.map((step, index) => ({
        number: formatStepNumber(index),
        label: `${content.home.process.stepLabel} ${String(index + 1)}`,
        icon: step.icon,
        title: step.title,
        text: step.text,
      })),
    },
    finalCta: { ...content.home.finalCta, id: "contacts-cta" },
    projects: {
      label: content.projects.sectionLabel,
      title: content.projects.title,
      empty: content.projects.emptyMessage,
      previousLabel: content.projects.previousLabel,
      nextLabel: content.projects.nextLabel,
      items: mapProjectItems(content.projects.items),
    },
    reviews: {
      label: content.testimonials.sectionLabel,
      items: selectVisibleReviews(content.testimonials.items, deployment).map(
        (item) => ({ quote: item.quote, source: item.source }),
      ),
    },
  };
}
