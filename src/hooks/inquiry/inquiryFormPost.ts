/**
 * @file HTTP post for inquiry submissions.
 */

/**
 * Posts JSON to the inquiry API route.
 *
 * @param body - Serialized inquiry fields.
 * @returns HTTP ok flag, status, and optional API message or field errors.
 */
export async function postInquiryJson(body: Record<string, unknown>): Promise<{
  ok: boolean;
  status: number;
  message?: string;
  fieldErrors?: Record<string, string>;
}> {
  const response = await fetch("/api/inquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await response.json()) as {
    message?: string;
    fieldErrors?: Record<string, string>;
  };
  return {
    ok: response.ok,
    status: response.status,
    ...(json.message !== undefined ? { message: json.message } : {}),
    ...(json.fieldErrors !== undefined ? { fieldErrors: json.fieldErrors } : {}),
  };
}
