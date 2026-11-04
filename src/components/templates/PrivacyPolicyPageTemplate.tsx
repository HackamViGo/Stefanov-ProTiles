/**
 * @file UI-LOGIC-DATA.md — privacy policy page layout.
 */

import type { ReactElement } from "react";
import { PageHero } from "../organisms/shared/PageHero";
import { PrivacyPolicyPageBody } from "../organisms/shared/PrivacyPolicyPageBody";

/**
 * Arranges the privacy policy hero and body copy.
 *
 * @param props - Hero copy and policy paragraphs.
 * @returns The privacy policy page template.
 */
export function PrivacyPolicyPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  paragraphs: string[];
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <PrivacyPolicyPageBody paragraphs={props.paragraphs} />
    </>
  );
}
