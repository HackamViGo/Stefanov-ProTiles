/**
 * @file docs/standards/testing.md — findings from content-architecture audit scans.
 */

export type AuditRuleId =
  | "ui.cyrillic"
  | "ui.hardcodedBrand"
  | "ui.enMenuFallback"
  | "ui.heroPhotoAlt"
  | "ui.ariaLabelledbyHeadingId"
  | "ui.formMicroCopy"
  | "logic.cyrillicUserCopy"
  | "data.siteMetaTitleSeparator"
  | "data.siteMetaBrandLockup"
  | "chrome.uiUnvalidatedCast";

export type AuditFinding = {
  ruleId: AuditRuleId;
  file: string;
  line: number;
  message: string;
  scopes: string[];
};
