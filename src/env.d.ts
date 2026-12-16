/**
 * @file declares the environment variables the app reads, so they can be accessed with dot notation.
 */

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      /** Public contact phone shown on the contacts page. */
      readonly NEXT_PUBLIC_CONTACT_PHONE?: string;
      /** Mailbox that receives the contacts form inquiry (K3-1). */
      readonly NEXT_PUBLIC_CONTACT_EMAIL?: string;
    }
  }
}

export {};
