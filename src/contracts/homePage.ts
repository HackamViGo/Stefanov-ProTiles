/**
 * @file UI-LOGIC-DATA.md — home page view model shared by Logic and templates.
 */

export type HomePageViewModel = {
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
};
