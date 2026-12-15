/**
 * @file contact links and phone formats (K2-4, K2-5, C13-2).
 */

/**
 * Builds an E.164 string with leading `+` from a public phone value.
 *
 * @param phone - Raw env phone (e.g. Bulgarian local starting with `0`).
 * @returns Normalized E.164 or null when not dialable.
 */
export function toE164Phone(phone: string): string | null {
  const trimmed = phone.trim();
  if (trimmed === "") {
    return null;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 8) {
    return null;
  }
  if (trimmed.startsWith("+")) {
    return `+${digits}`;
  }
  if (digits.startsWith("0") && digits.length >= 9) {
    return `+359${digits.slice(1)}`;
  }
  return `+${digits}`;
}

/**
 * `tel:` link for mobile dialers.
 *
 * @param e164 - Phone with leading `+`.
 * @returns tel href.
 */
export function buildTelUrl(e164: string): string {
  return `tel:${e164}`;
}

/**
 * `tel:` href from a raw public phone when E.164 normalization is not possible.
 *
 * @param phone - Raw phone from env or content.
 * @returns Dial href using E.164 when valid, otherwise stripped local digits.
 */
export function buildTelHrefFromPhone(phone: string): string {
  const e164 = toE164Phone(phone);
  if (e164 !== null) {
    return buildTelUrl(e164);
  }
  return `tel:${phone.replace(/\s/g, "")}`;
}

/**
 * Spaces a ten-digit Bulgarian local mobile for display (K2-4).
 *
 * @param phone - Raw phone from env.
 * @returns Grouped display such as `0894 235 435`.
 */
export function formatDisplayPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0")) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone.trim();
}

/**
 * Masks a Bulgarian mobile for the header call pill (C13-2).
 *
 * @param phone - Raw phone from env.
 * @returns Masked label such as `+359 89X XXX XXX`.
 * @throws {Error} When the phone is not a Bulgarian mobile number.
 */
export function formatMaskedPhone(phone: string): string {
  const e164 = toE164Phone(phone);
  const national = e164?.startsWith("+359") === true ? e164.slice(4) : "";
  if (!/^\d{9}$/.test(national)) {
    throw new Error(
      `formatMaskedPhone: expected a Bulgarian mobile number, got "${phone}"`,
    );
  }
  return `+359 ${national.slice(0, 2)}X XXX XXX`;
}

/** Subject and body to prefill in a mail compose window (K3-1). */
export type MailDraft = {
  /** Mail subject. */
  subject: string;
  /** Plain-text mail body, lines separated by `\n`. */
  body: string;
};

/**
 * Gmail web compose URL with the recipient prefilled (K2-5, K3-1).
 *
 * @param email - Public contact email.
 * @param draft - Optional subject and body to prefill.
 * @returns https compose href.
 */
export function buildGmailComposeUrl(email: string, draft?: MailDraft): string {
  const to = encodeURIComponent(email.trim());
  const base = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`;
  if (draft === undefined) {
    return base;
  }
  const su = encodeURIComponent(draft.subject);
  const body = encodeURIComponent(draft.body);
  return `${base}&su=${su}&body=${body}`;
}

/**
 * mailto link for mobile mail clients.
 *
 * @param email - Public contact email.
 * @param draft - Optional subject and body to prefill.
 * @returns mailto href; body lines use CRLF as RFC 6068 asks.
 */
export function buildMailtoUrl(email: string, draft?: MailDraft): string {
  const base = `mailto:${email.trim()}`;
  if (draft === undefined) {
    return base;
  }
  const subject = encodeURIComponent(draft.subject);
  const body = encodeURIComponent(draft.body.replace(/\n/g, "\r\n"));
  return `${base}?subject=${subject}&body=${body}`;
}
