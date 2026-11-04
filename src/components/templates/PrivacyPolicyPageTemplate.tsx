/**
 * @file UI-LOGIC-DATA.md — privacy policy page layout.
 */

import type { ReactElement } from "react";
import type { PrivacyPolicyPageViewModel } from "../../contracts/marketingPages";
import { PageHero } from "../organisms/shared/PageHero";
import { ProseSection } from "../organisms/shared/ProseSection";

/**
 * Arranges the privacy policy hero and body copy.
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
