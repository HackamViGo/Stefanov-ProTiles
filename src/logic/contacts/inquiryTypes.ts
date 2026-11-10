/**
 * @file inquiry payload and result types.
 */

/**
 * Normalized inquiry fields from the client or API.
 */
export type InquiryPayload = {
  /** Submitter display name. */
  name: string;
  /** Callback phone number. */
  phone: string;
  /** Reply email address. */
  email: string;
  /** Selected service category value. */
  serviceCategory: string;
  /** City or district for the job site. */
  location: string;
  /** Free-text project description. */
  message: string;
  /** Whether privacy consent was given. */
  consent: boolean;
  /** Honeypot field; must stay empty for real submissions. */
  companyWebsite: string;
  /** Calculator branch when sent from final screen. */
  calculatorBranch?: string;
  /** Serialised FlowAnswers JSON. */
  calculatorAnswersJson?: string;
  /** Client-displayed total label. */
  calculatorClientTotal?: string;
};

/**
 * Outcome of validating and accepting an inquiry.
 */
export type InquiryProcessResult =
  | { ok: true; message: string }
  | {
      ok: false;
      status: number;
      message: string;
      fieldErrors?: Record<string, string>;
    };
