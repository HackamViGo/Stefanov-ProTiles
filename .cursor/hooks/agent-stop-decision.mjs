/**
 * Pure stop-hook decision: one followup per failing streak.
 *
 * Always run tier-1 outside this module. Then call decideStopFollowup with the
 * gate result and prior idempotency fields.
 */

/**
 * @typedef {{ followupSent?: boolean, failedFingerprint?: string | null }} StopPrior
 * @typedef {{
 *   kind: "silent" | "followup",
 *   followupSent: boolean,
 *   failedFingerprint: string | null,
 * }} StopDecision
 */

/**
 * Decide followup + next idempotency state after a tier-1 run.
 *
 * Rules (owner interpretation of “one followup per failing streak”):
 * - Success → followupSent=false, failedFingerprint=null, silent `{}`.
 * - Fail + followupSent=true → silent (no new followup).
 * - Fail + followupSent=false + failedFingerprint===fp → silent.
 * - Else fail → followup and followupSent=true.
 *
 * @param {{ ok: boolean, fingerprint: string, prior: StopPrior | null }} input
 * @returns {StopDecision}
 */
export function decideStopFollowup(input) {
  const { ok, fingerprint, prior } = input;
  const followupSent = prior?.followupSent === true;
  const failedFingerprint =
    typeof prior?.failedFingerprint === "string" &&
    prior.failedFingerprint.length > 0
      ? prior.failedFingerprint
      : null;

  if (ok) {
    return {
      kind: "silent",
      followupSent: false,
      failedFingerprint: null,
    };
  }

  if (followupSent) {
    return {
      kind: "silent",
      followupSent: true,
      failedFingerprint: failedFingerprint ?? fingerprint,
    };
  }

  if (failedFingerprint === fingerprint) {
    return {
      kind: "silent",
      followupSent: false,
      failedFingerprint,
    };
  }

  return {
    kind: "followup",
    followupSent: true,
    failedFingerprint: fingerprint,
  };
}
