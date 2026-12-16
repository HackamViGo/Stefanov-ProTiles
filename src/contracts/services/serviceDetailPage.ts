/**
 * @file service detail route view model (`/services/<slug>`).
 */

import type { SiteCallAction } from "../site/siteChrome";
import type { ServiceDetailBand } from "./serviceDetailBands";

/** Lead paragraphs of a service page. */
export type ServiceDetailIntroData = {
  /** Lead paragraphs before sections; "\n" is a line break on desktop. */
  paragraphs: string[];
  /** Show the lead as a large statement. */
  statement?: boolean;
};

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

/** Props for the service detail template. */
export type ServiceDetailPageViewModel = {
  /** Route slug matching JSON filename. */
  slug: string;
  /** Thin page hero copy. */
  chrome: ServiceDetailChrome;
  /** Lead paragraphs before sections. */
  intro: ServiceDetailIntroData;
  /** Main editorial sections. */
  sections: ServiceDetailSection[];
  /** Footer CTA block. */
  cta: ServiceDetailCta;
  /** The three end-of-page buttons. */
  actions: ServiceDetailActions;
  /** Section runs laid out beside (or without) one visual each. */
  bands: ServiceDetailBand[];
  /** Temporary owner note, shown only under `next dev`. */
  devNote?: string;
};

/** What one `content/services/<slug>.json` file holds, before the shared actions are added. */
export type ServiceDetailPageData = Omit<ServiceDetailPageViewModel, "actions">;

/** Known service detail slugs (URLs + JSON filenames). */
export type ServiceDetailSlug = "bathroom" | "interior" | "exterior" | "stairs";
