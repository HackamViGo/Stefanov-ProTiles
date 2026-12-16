/**
 * @file drops sample reviews outside dev and preview (C14-8, ADR-0034).
 */

/** Where the page renders. */
export type Deployment = "development" | "preview" | "production";

/** One review row from Data. */
export type Review = {
  /** The client's words. */
  quote: string;
  /** Who said it and about which job. */
  source: string;
  /** True for placeholder text that must never reach production. */
  sample: boolean;
};

/**
 * Reads the deployment from the environment; anything unknown is production.
 *
 * @param env - `NODE_ENV` and `VERCEL_ENV` values.
 * @returns The deployment, failing closed to production.
 */
export function readDeployment(env: {
  NODE_ENV?: string;
  VERCEL_ENV?: string;
}): Deployment {
  if (env.NODE_ENV === "development") return "development";
  if (env.VERCEL_ENV === "preview") return "preview";
  return "production";
}

/**
 * Keeps sample reviews only on development and preview.
 *
 * @param items - All reviews from Data.
 * @param deployment - Where the page renders.
 * @returns The reviews that may be shown.
 */
export function selectVisibleReviews(
  items: Review[],
  deployment: Deployment,
): Review[] {
  if (deployment !== "production") return items;
  return items.filter((item) => !item.sample);
}
