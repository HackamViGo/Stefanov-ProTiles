/**
 * @file service detail route view model (`/services/<slug>`).
 */

import type { SiteCallAction } from "../site/siteChrome";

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
  /** Bold the part of each bullet before its first colon. */
  boldLabels?: boolean;
  /** Nested subsections when present. */
  subsections?: ServiceDetailSubsection[];
};

/** Two-row story layout: text|image then image|text. */
export type ServiceDetailZigzagLayout = {
  /** Last section index on the first (text-left) band (inclusive). */
  splitAfterSectionIndex: number;
  /** Image for the second band (left column on desktop). */
  secondStoryImageSrc: string;
  /** Alt text for the second band image. */
  secondStoryImageAlt: string;
  /** Widen the second-band photo column (exterior wide AVIF only). */
  wideSecondBandImage?: boolean;
  /** Optional image stacked under the first-band story photo. */
  firstBandStackedImageSrc?: string;
  /** Alt text for the stacked first-band photo. */
  firstBandStackedImageAlt?: string;
};

/** Closing question and the line under the buttons; the buttons come from {@link ServiceDetailActions}. */
export type ServiceDetailCta = {
  /** The gold question above the buttons. */
  heading: string;
  /** Supporting line under the buttons. */
  body: string;
  /** Calculator deep link for this branch. */
  calculatorHref: string;
};

/** The three end-of-page actions, shared by every service page. */
export type ServiceDetailActions = {
  /** Calculator button label. */
  calculatorLabel: string;
  /** Inspection request route (the contacts page). */
  inspectionHref: string;
  /** Inspection button label. */
  inspectionLabel: string;
  /** Call button data, or null when no public phone is configured. */
  call: SiteCallAction | null;
};

/** Before/after story column (slider) for a service detail page. */
export type ServiceDetailStoryCompare = {
  /** Before image path under `/media/…`. */
  beforeSrc: string;
  /** Alt text for the before image. */
  beforeAlt: string;
  /** After image path under `/media/…`. */
  afterSrc: string;
  /** Alt text for the after image. */
  afterAlt: string;
  /** Accessible name for the slider control. */
  sliderLabel: string;
};

/** One composited step layer in the stairs scroll-reveal block. */
export type ServiceDetailStairsRevealStep = {
  /** AVIF path under `/media/…`. */
  src: string;
  /** Alt text (empty when decorative). */
  alt: string;
  /** Left offset in frame pixels. */
  x: number;
  /** Top offset in frame pixels. */
  y: number;
  /** Layer width in frame pixels. */
  width: number;
  /** Layer height in frame pixels. */
  height: number;
};

/** Scroll-driven tile reveal above the stairs story photo. */
export type ServiceDetailStairsReveal = {
  /** Compositing frame width (px). */
  frameWidth: number;
  /** Compositing frame height (px). */
  frameHeight: number;
  /** Scroll track length as a multiple of viewport height. */
  scrollScreens: number;
  /** Base photo before tiling. */
  baseSrc: string;
  /** Alt text for the base (untiled) photo. */
  baseAlt: string;
  /** Finished photo crossfade target. */
  finalSrc: string;
  /** Alt text for the finished stair photo. */
  finalAlt: string;
  /** Bottom-to-top step layers (seven tiles). */
  steps: ServiceDetailStairsRevealStep[];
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
  /** The three end-of-page buttons. */
  actions: ServiceDetailActions;
  /** Story column image URL when a photo is used. */
  storyImageSrc?: string;
  /** Story image alt text when a photo is used. */
  storyImageAlt?: string;
  /** Before/after slider story column (mutually exclusive with storyImage*). */
  storyCompare?: ServiceDetailStoryCompare;
  /** Optional zigzag story bands; omit for single-column layout. */
  zigzag?: ServiceDetailZigzagLayout;
  /** Optional stairs-only scroll reveal (mutually exclusive with zigzag). */
  stairsReveal?: ServiceDetailStairsReveal;
};

/** What one `content/services/<slug>.json` file holds, before the shared actions are added. */
export type ServiceDetailPageData = Omit<ServiceDetailPageViewModel, "actions">;

/** Known service detail slugs (URLs + JSON filenames). */
export type ServiceDetailSlug = "bathroom" | "interior" | "exterior" | "stairs";
