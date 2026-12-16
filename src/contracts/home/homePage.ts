/**
 * @file home page view model shared by Logic and templates.
 */

/** Icon places of the process steps (C14-6, C14-11). */
export const PROCESS_STEP_ICONS = [
  "step-inspection",
  "step-planning",
  "step-execution",
  "step-final",
] as const;

/** One process step icon place. */
export type ProcessStepIcon = (typeof PROCESS_STEP_ICONS)[number];

/** Props for the home route template. */
export type HomePageViewModel = {
  /** Hero section copy and imagery. */
  hero: {
    id: string;
    label: string;
    titleLead: string;
    titleSecond: string;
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
  /** Trust strip with numbered points. */
  trust: {
    label: string;
    points: {
      number: string;
      title: string;
      lines: [string, string];
    }[];
  };
  /** Services preview section. */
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
  /** Process section with steps. */
  process: {
    id: string;
    label: string;
    title: string;
    text: string;
    photoSrc: string;
    photoAlt: string;
    moreHref?: string;
    moreLabel?: string;
    steps: {
      number: string;
      label: string;
      icon: ProcessStepIcon;
      title: string;
      text: string;
    }[];
  };
  /** Bottom call-to-action block. */
  finalCta: {
    id: string;
    label: string;
    title: string;
    titleItalic: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  /** Featured projects grid. */
  projects: {
    label: string;
    title: string;
    empty: string;
    previousLabel: string;
    nextLabel: string;
    items: {
      href: string;
      number: string;
      title: string;
      text: string;
      photoSrc: string;
      photoAlt: string;
    }[];
  };
  /** Reviews box beside the project covers; empty list hides the box. */
  reviews: {
    label: string;
    items: { quote: string; source: string }[];
  };
};
