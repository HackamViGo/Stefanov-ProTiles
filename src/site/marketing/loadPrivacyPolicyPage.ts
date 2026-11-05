/**
 * @file UI-LOGIC-DATA.md — privacy policy route view model.
 */

import type { PrivacyPolicyPageViewModel } from "../../contracts/marketingPages";
import { readContentJson } from "../shared/readContentJson";
import { parsePrivacyPolicyData } from "./parsePrivacyPolicyData";
import { parsePagesData } from "./parsePagesData";

/**
 * Builds the privacy policy page view model.
 * {@link readContentJson} {@link parsePagesData} {@link parsePrivacyPolicyData}
 *
 * @returns Page hero and policy paragraphs.
 */
export function loadPrivacyPolicyPage(): PrivacyPolicyPageViewModel {
  const pages = parsePagesData(readContentJson("content/page-hero.json"));
  const policy = parsePrivacyPolicyData(
    readContentJson("content/privacy-policy.json"),
  );
  return {
    hero: pages["privacy-policy"],
    paragraphs: policy.paragraphs,
  };
}
