/**
 * @file shared webhook fetch mock for inquiry logic tests.
 */

import { vi } from "vitest";

/**
 * Creates a fetch stub that accepts webhook delivery.
 *
 * @returns A fetch stub that accepts webhook delivery.
 */
export function stubInquiryWebhookFetch(): typeof fetch {
  return vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
}
