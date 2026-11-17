---
kind: runbook
id: 011-gate-allow-001-esc02-bypass-allowlist
title: "Owner action: signed bypass allowlist (ESC-02)"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
---

## Owner action: GATE-ALLOW-001 / ESC-02

Do not treat this file as an implementation. Agents must not edit
`scripts/bypass-allowlist.json` or `scripts/check-bypass-annotations.ts`.

Source: gate-integrity report ESC-02 (2026-11-12). Backlog: GATE-ALLOW-001.

Today: orphan rows and empty `note` values fail the detector
(`listAllowlistIntegrityProblems` shipped with GATE-ALLOW-002). There is no HMAC
and no CODEOWNERS on the allowlist. `docs/standards/testing.md` already says
allowlist-only diffs are owner-reviewed. On 2026-11-12 the axis verified two
live rows (GATE-ALLOW-007). Re-count before choosing.

## Options and consequences

| Option | What it is                                                                                                                               | Consequence                                                                                                                                                                                            |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| (A)    | Mirror the test registry: HMAC signature plus an approve script (owner key, same trust boundary as `tests/manifest.lock.json` + `.sig`). | A well-formed allowlist edit fails the gate until the owner approves. Stops quiet agent widening of bypasses. Extra owner step on every legitimate row. New gate script is a protected change.         |
| (B)    | GitHub CODEOWNERS on `scripts/bypass-allowlist.json` only, plus "require review from Code Owners" on the default branch.                 | Pull requests cannot merge an allowlist edit without the owner. Local commits, direct pushes, and `--no-verify` still change the file until branch protection requires the check. No new HMAC tooling. |
| (C)    | Keep review-on-trust. Detector stays as shipped (orphan rows, non-empty `note`, scan of `src/`, `scripts/`, `tests/`).                   | Fastest. A committer or agent can add a matching bypass plus a note and the gate stays green. No cryptographic or code-owner approve.                                                                  |

**Recommendation (axis):** **(B) short-term** while there is no HMAC. **(A) if
agents land allowlist edits often.**

(C) is the status quo. Pick it only to accept unsigned allowlist edits.

## Exact next steps — (B) now

1. Add a repository `CODEOWNERS` file whose only required rule is
   `scripts/bypass-allowlist.json` and the GitHub user or team that may approve
   it. Do not put other paths in that first file unless you mean to require
   review for them too.
2. In GitHub branch protection / rulesets for the default branch: enable
   **Require review from Code Owners**. Keep the existing quality-gate required
   check (tier 2) if it is already required.
3. Leave `scripts/check-bypass-annotations.ts` and the allowlist bytes
   unchanged.
4. Tell agents: allowlist diffs still need your review; CODEOWNERS is the merge
   gate, not a local signature.

## Exact next steps — switch to (A) if edits are frequent

1. Count allowlist diffs since 2026-11-12. If they are recurring agent or
   drive-by edits, stop at (B) and do (A).
2. Owner-only: add a signature file (or embedded signature) and an approve
   command that reads the owner key the same way
   `pnpm run test:registry:approve` does (key file under `.USER/`, never pasted
   into chat).
3. Owner-only: fail `check-bypass-annotations` when the signature is missing or
   does not match, including when `CI=true`.
4. Document the approve command next to the test-registry section in
   `docs/standards/testing.md`. Agents disclose the reason; they do not
   hand-edit the allowlist or the signature.
5. Commit allowlist, signature, and detector together.

## Do not

- Add rows, notes, or ignores in this pass.
- Weaken orphan or `note` checks.
- Copy the test-registry key into the repo.
