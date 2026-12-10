/**
 * @file public contact phone from environment (K2-1).
 */

/**
 * Public contact phone shown on the contacts page.
 */
export type PublicContactInfo = {
  /** Public contact phone or null when unset. */
  phone: string | null;
};

/**
 * Reads the display-only contact phone from env.
 *
 * @param env - Process environment.
 * @returns The phone when configured.
 */
export function readPublicContactInfo(
  env: NodeJS.ProcessEnv = process.env,
): PublicContactInfo {
  const phone = env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || null;
  return { phone };
}
