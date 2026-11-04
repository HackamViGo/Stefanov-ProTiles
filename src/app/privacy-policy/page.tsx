/**
 * @file UI-LOGIC-DATA.md — privacy policy route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PrivacyPolicyPageTemplate } from "../../components/templates/PrivacyPolicyPageTemplate";
import { loadDocumentTitle } from "../../site/chrome/loadSiteMeta";
import { loadPrivacyPolicyPage } from "../../site/marketing/loadPrivacyPolicyPage";

export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("privacy-policy") };
}

/**
 * Renders the privacy policy page.
 */
export default function PrivacyPolicyPage(): ReactElement {
  return <PrivacyPolicyPageTemplate {...loadPrivacyPolicyPage()} />;
}
