/**
 * @file UI-LOGIC-DATA.md — public contact channels from environment.
 */

/**
 * Public contact channels shown on the contacts page.
 */
export type PublicContactInfo = {
  /** Public contact email or null when unset. */
  email: string | null;
  /** Public contact phone or null when unset. */
  phone: string | null;
};

/**
 * Reads display-only contact channels from env.
 *
 * @param env - Process environment.
 * @returns Email and phone when configured.
 */
export function readPublicContactInfo(
  env: NodeJS.ProcessEnv = process.env,
): PublicContactInfo {
  const email = env["NEXT_PUBLIC_CONTACT_EMAIL"]?.trim() || null;
  const phone = env["NEXT_PUBLIC_CONTACT_PHONE"]?.trim() || null;
  return { email, phone };
}
