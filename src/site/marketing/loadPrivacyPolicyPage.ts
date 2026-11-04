/**
 * @file UI-LOGIC-DATA.md — privacy policy route view model.
 */

import { readContentJson } from "../shared/readContentJson";
import { parsePagesData, parsePrivacyPolicyData } from "./parsePagesData";

/**
 * Builds the privacy policy page view model.
 * {@link readContentJson} {@link parsePagesData} {@link parsePrivacyPolicyData}
 *
 * @returns Page hero and policy paragraphs.
 */
export function loadPrivacyPolicyPage() {
  const pages = parsePagesData(readContentJson("content/pages.json"));
  const policy = parsePrivacyPolicyData(
    readContentJson("content/privacy-policy.json"),
  );
  return {
    hero: pages["privacy-policy"],
    paragraphs: policy.paragraphs,
  };
}
