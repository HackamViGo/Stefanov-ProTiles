/**
 * @file declares the environment variables the app reads, so they can be accessed with dot notation.
 */

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      /** Public contact email shown on the contacts page. */
      readonly NEXT_PUBLIC_CONTACT_EMAIL?: string;
      /** Public contact phone shown on the contacts page. */
      readonly NEXT_PUBLIC_CONTACT_PHONE?: string;
      /** Webhook that receives validated inquiries. */
      readonly INQUIRY_WEBHOOK_URL?: string;
    }
  }
}

export {};
