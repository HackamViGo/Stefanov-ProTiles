/**
 * @file service detail route view model (`/services/<slug>`).
 */

/** Eyebrow + title band (no lead). */
type ServiceDetailChrome = {
  /** Short label above the H1. */
  eyebrow: string;
  /** Service detail page title. */
  title: string;
};

/** Nested block under a section (e.g. decking sub-headings). */
export type ServiceDetailSubsection = {
  /** Subsection heading. */
  title: string;
  /** Body paragraphs. */
  paragraphs: string[];
};

/** One content block on a service detail page. */
export type ServiceDetailSection = {
  /** Section heading. */
  title: string;
  /** Introductory paragraphs when present. */
  paragraphs?: string[];
  /** Bullet list when present. */
  bullets?: string[];
  /** Nested subsections when present. */
  subsections?: ServiceDetailSubsection[];
};

/** Closing CTA block with calculator and optional links. */
export type ServiceDetailCta = {
  /** CTA heading. */
  heading: string;
  /** Supporting copy under the heading. */
  body: string;
  /** Calculator deep link for this branch. */
  calculatorHref: string;
  /** Primary button label. */
  calculatorLabel: string;
  /** Optional contacts route. */
  contactsHref?: string;
  /** Contacts button label when href is set. */
  contactsLabel?: string;
  /** Optional projects route. */
  projectsHref?: string;
  /** Projects button label when href is set. */
  projectsLabel?: string;
};

/** Props for the service detail template. */
export type ServiceDetailPageViewModel = {
  /** Route slug matching JSON filename. */
  slug: string;
  /** Thin page hero copy. */
  chrome: ServiceDetailChrome;
  /** Lead paragraphs before sections. */
  intro: { paragraphs: string[] };
  /** Main editorial sections. */
  sections: ServiceDetailSection[];
  /** Footer CTA block. */
  cta: ServiceDetailCta;
  /** Story column image URL. */
  storyImageSrc: string;
  /** Story image alt text. */
  storyImageAlt: string;
};

/** Known service detail slugs (URLs + JSON filenames). */
export type ServiceDetailSlug = "bathroom" | "interior" | "exterior" | "stairs";
