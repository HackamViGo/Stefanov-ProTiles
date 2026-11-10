/**
 * @file privacy policy route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { PrivacyPolicyPageTemplate } from "@/ui/components/templates/privacy-policy/PrivacyPolicyPageTemplate";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadPrivacyPolicyPage } from "@/logic/privacy-policy/loadPrivacyPolicyPage";

/** Supplies the document title for the privacy policy page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("privacy-policy") };
}

/**
 * Renders the privacy policy page.
 */
export default function PrivacyPolicyPage(): ReactElement {
  return <PrivacyPolicyPageTemplate {...loadPrivacyPolicyPage()} />;
}
