/**
 * @file UI-LOGIC-DATA.md — privacy policy route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PrivacyPolicyPageTemplate } from "../../components/templates/PrivacyPolicyPageTemplate";
import { loadPrivacyPolicyPage } from "../../site/marketing/loadPrivacyPolicyPage";

export const metadata: Metadata = {
  title: "Политика за поверителност",
};

/**
 * Renders the privacy policy page.
 * {@link loadPrivacyPolicyPage}
 *
 * @returns The filled privacy policy template.
 */
export default function PrivacyPolicyPage(): ReactElement {
  return <PrivacyPolicyPageTemplate {...loadPrivacyPolicyPage()} />;
}
