/**
 * @file LocalBusiness structured-data content (C15-7).
 */

/** Schema.org weekday name. */
export type LocalBusinessDay =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

/** One opening-hours rule: the same hours on one or more days. */
export type LocalBusinessHours = {
  /** Days the rule covers. */
  days: LocalBusinessDay[];
  /** Opening time, `HH:MM`. */
  opens: string;
  /** Closing time, `HH:MM`. */
  closes: string;
};

/** Content of content/site/local-business.json. */
export type LocalBusinessContent = {
  /** Cities served; the business has no public street address. */
  areaServed: string[];
  /** Opening hours; a day without a rule is closed. */
  openingHours: LocalBusinessHours[];
};
