/**
 * @file structured inquiry logging without visitor PII.
 */

/**
 * Writes a single inquiry outcome line for host logs (e.g. Vercel).
 *
 * @param messageCode - Logic message such as `delivery_failed`.
 * @param httpStatus - HTTP status returned to the client.
 */
export function logInquiryServerEvent(
  messageCode: string,
  httpStatus: number,
): void {
  console.error(
    `[inquiry] code=${messageCode} httpStatus=${String(httpStatus)}`,
  );
}
