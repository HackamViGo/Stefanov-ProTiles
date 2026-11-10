/**
 * @file privacy policy page layout.
 */

import type { ReactElement } from "react";
import type { PrivacyPolicyPageViewModel } from "@/contracts/privacy-policy/privacyPolicyPage";
import { PageHero } from "../../organisms/shared/PageHero";
import { ProseSection } from "../../organisms/shared/ProseSection";

/**
 * Arranges the privacy policy hero and body copy.
 *
 * @param props - Privacy policy page view model from Logic.
 */
export function PrivacyPolicyPageTemplate(
  props: PrivacyPolicyPageViewModel,
): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <ProseSection paragraphs={props.paragraphs} />
    </>
  );
}
