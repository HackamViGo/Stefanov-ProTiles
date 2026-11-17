/**
 * @file Shared inquiry test fixtures (webhook env + valid body).
 */

/** Default webhook URL used by inquiry logic/route tests. */
export const INQUIRY_TEST_WEBHOOK_URL = "https://example.test/hook";

/**
 * Builds a process env with a configured inquiry webhook URL.
 *
 * @param webhookUrl - Webhook URL to inject.
 * @returns Env object with INQUIRY_WEBHOOK_URL set.
 */
export function inquiryTestEnv(
  webhookUrl: string = INQUIRY_TEST_WEBHOOK_URL,
): NodeJS.ProcessEnv {
  return {
    ...process.env,
    INQUIRY_WEBHOOK_URL: webhookUrl,
  };
}

/**
 * Builds a valid inquiry JSON body with optional field overrides.
 *
 * @param overrides - Fields to replace on the default body.
 * @returns Inquiry body suitable for parseInquiryJson / route POST.
 */
export function inquiryValidBody(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    name: "Test",
    phone: "0888000000",
    email: "a@example.com",
    serviceCategory: "bathroom",
    location: "Varna",
    message: "",
    consent: true,
    companyWebsite: "",
    ...overrides,
  };
}
