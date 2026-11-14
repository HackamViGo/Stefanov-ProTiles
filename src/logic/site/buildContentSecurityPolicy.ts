/**
 * @file builds the sitewide Content-Security-Policy string from a request nonce.
 */

/**
 * Inputs for {@link buildContentSecurityPolicy}.
 */
export type BuildContentSecurityPolicyInput = {
  /** Per-request CSP nonce (base64). */
  nonce: string;
  /** When true, script-src includes `'unsafe-eval'` for React dev tooling. */
  isDev: boolean;
};

/**
 * Builds a strict CSP header value for one request.
 *
 * `script-src` uses a per-request nonce and `strict-dynamic` (no `'unsafe-inline'`).
 * `style-src` keeps `'unsafe-inline'` because Motion and React inline `style`
 * attributes cannot carry nonces — documented exception in SECURITY.md.
 *
 * @param input - Fresh nonce and whether the Node process is development.
 * @returns Single-line Content-Security-Policy header value.
 */
export function buildContentSecurityPolicy(
  input: BuildContentSecurityPolicyInput,
): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${input.nonce}'`,
    "'strict-dynamic'",
    ...(input.isDev ? ["'unsafe-eval'"] : []),
  ].join(" ");

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}
