/**
 * @file finding types for content-architecture audit scans.
 */

/** Registered rule ids for the content-architecture scanner. */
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

/** One content-architecture audit hit with route scopes. */
export type AuditFinding = {
  /** Rule that fired. */
  ruleId: AuditRuleId;
  /** Repo-relative file path. */
  file: string;
  /** 1-based line number. */
  line: number;
  /** Human-readable detail. */
  message: string;
  /** Route scopes from {@link scopesForPath}. */
  scopes: string[];
};
