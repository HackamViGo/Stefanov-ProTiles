/**
 * @file public contact phone and email from environment (K2-1, K3-1, C13-2).
 */

/**
 * Public contact phone shown on the contacts page and in the site header.
 */
export type PublicContactInfo = {
  /** Public contact phone or null when unset. */
  phone: string | null;
  /** Public inquiry mailbox or null when unset (K3-1). */
  email: string | null;
};

/**
 * Reads the public contact phone and inquiry email from env.
 *
 * @param env - Process environment.
 * @returns The phone and email when configured.
 */
export function readPublicContactInfo(
  env: NodeJS.ProcessEnv = process.env,
): PublicContactInfo {
  const phone = env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || null;
  const email = env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null;
  return { phone, email };
}
