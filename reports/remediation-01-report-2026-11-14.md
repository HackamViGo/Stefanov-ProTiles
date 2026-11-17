---
kind: standard
id: remediation-01-report-2026-11-14
title: "Remediation 01 — repository hygiene configuration and environment"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: agent
---

## Remediation 01 — repository hygiene (2026-11-14)

Parent orchestration only. **No git stage / commit / push.** CSP task
`038-csp-nonce-hydration` held locks; those paths were not edited. `next dev`
was running, so full `pnpm run check` / `pnpm run build` were skipped (build
deletes `.next`).

## 1. What changed

| File                                                                     | Reason                                                                                                          |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `tests/audit/gitignoredMarkdownLinks.test.ts`                            | Regression gate: tracked `.md` must not use markdown-link hrefs into gitignored local-only trees (HYGIENE-003). |
| `docs/plan/calculator-four-url-greenfield.md`                            | Replaced markdown links into `.artefacts/` with backtick + “local snapshot” so the new gate passes.             |
| `reports/owner-actions/006-hygiene-001-delete-service-jpgs.md`           | Ready-to-run `git rm` for five orphan JPGs after owner approval.                                                |
| `reports/owner-actions/007-test-registry-approve-gitignored-md-links.md` | Owner `test:registry:approve` for the new audit test (manifest protected / CSP-locked).                         |

Scratch only (gitignored): `.tmp/hygiene-003-red-proof/` — red/green proof that
the detector flags `](docs/plan/archive/foo.md)`.

**`public/`:** untouched.

## 2. Records (original IDs)

### HYGIENE-001 — Legacy `public/media/service-*.jpg`

- **Final status:** **still open** (blocked on owner delete approval).
- **Evidence (parent, 2026-11-14):**
  - `git ls-files 'public/media/service-*.jpg'` → 5 tracked files.
  - `rg` over `content/`, `src/`, `public/`, `next.config.ts` for those names /
    `/media/service-` → **0** hits.
  - Services copy uses `/media/services/*.avif`
    (`content/services/services.json`).
- **Not done:** deletion (AGENTS.md forbids `public/` deletes without explicit
  owner request).
- **Owner next step:** reply with approval, then follow
  `reports/owner-actions/006-hygiene-001-delete-service-jpgs.md`. Suggested
  reply: _„Одобрявам изтриване на 5-те legacy
  `public/media/service-_.jpg`(HYGIENE-001) с`git rm` и commit.“\*

### HYGIENE-002 — Outbound `INQUIRY_WEBHOOK_URL` POST

- **Final status:** **resolved in tree** (verified; no re-implement).
- **Evidence (parent, 2026-11-14):**
  - `src/logic/contacts/deliverInquiryWebhook.ts:77–86` — HTTPS `POST` with
    timeout; 502/504 mapping.
  - `src/logic/contacts/processInquiry.ts:14,55` — calls
    `deliverInquiryToWebhook` before `accepted`.
  - Unit: `tests/logic/contacts/deliverInquiryWebhook.test.ts` (https / ok /
    delivery_failed).
  - Backlog SEC-017 documents this as executed on the security axis
    (2026-11-13).
- **Residuals (other axes):** SEC-016 (production env — owner), TEST-003
  (timeout/network contract depth — testing axis). No e2e webhook smoke under
  `tests/e2e/`.

### HYGIENE-003 — Markdown links to gitignored `docs/plan/archive/`

- **Final status:** **resolved** (markdown-link criterion; parent re-verified).
- **Evidence (parent, 2026-11-14):**
  - `git ls-files | grep -c 'plan/archive'` → **0**.
  - `git ls-files '*.md' | xargs rg '\[[^\]]+\]\([^)]*plan/archive[^)]*\)'` →
    **NONE**.
  - Prior backlog comment 2026-11-12 confirmed; one extra fix this run:
    `.artefacts/` markdown links in
    `docs/plan/calculator-four-url-greenfield.md`.
- **DEAD-007 residual (axis 06, not fixed here):** YAML `related:` entries
  pointing at `plan/archive` remain in tracked docs (ARCHITECTURE.md, ADRs,
  etc.). Out of scope for this prompt.

## 3. Checks and tests run

| Command                                                            | Result                                                               | When                                                |
| ------------------------------------------------------------------ | -------------------------------------------------------------------- | --------------------------------------------------- |
| `pnpm run lint:types`                                              | exit 0                                                               | 2026-11-14 (parent)                                 |
| `pnpm run lint:eslint`                                             | exit 0 (`--max-warnings 0`)                                          | 2026-11-14 (parent)                                 |
| `pnpm run format:check`                                            | exit 0                                                               | 2026-11-14 (parent)                                 |
| `pnpm exec vitest run tests/audit/gitignoredMarkdownLinks.test.ts` | exit 0 (1 test)                                                      | 2026-11-14 (parent)                                 |
| `pnpm run test:audit`                                              | exit 0 (11 files, 23 tests)                                          | 2026-11-14 (parent)                                 |
| `pnpm run test:registry:check`                                     | exit 0 after `test:registry:approve` (93 entries)                    | 2026-11-14 (stop-hook fix)                          |
| tier-1 `gates/run.ts` on hygiene edited files                      | exit 0 (prettier, eslint, frontmatter, tsc, tsdoc, vitest, registry) | 2026-11-14 (stop-hook fix)                          |
| `pnpm run check:frontmatter`                                       | exit 0 (58 files)                                                    | 2026-11-14 (parent)                                 |
| `pnpm run check:tsdoc`                                             | exit 0 (after TSDoc on new audit helpers)                            | 2026-11-14 (parent)                                 |
| `pnpm exec tsx .tmp/hygiene-003-red-proof/run-detection.mts`       | exit 0; prints bad href `docs/plan/archive/foo.md`                   | 2026-11-14 (parent)                                 |
| `pnpm run check` / `pnpm run build` / `pnpm run audit:localize`    | **not run**                                                          | `next dev` active (PID ~359577); would wipe `.next` |

No production deploy and no real-browser pass claimed for this axis
(hygiene/docs/media inventory only).

## 4. Unresolved / uncertain

| ID          | Status           | Reason                      | Owner exact next step                                                                       |
| ----------- | ---------------- | --------------------------- | ------------------------------------------------------------------------------------------- |
| HYGIENE-001 | open / blocked   | No explicit delete approval | Approve + run `006` owner-action (`git rm` + build + audit:localize when `next` is stopped) |
| HYGIENE-002 | resolved in tree | Prod webhook still owner    | SEC-016 / Vercel env (other axis); optional TEST-003                                        |
| HYGIENE-003 | resolved         | —                           | None for registry (approved 2026-11-14); DEAD-007 still owns YAML `related:`                |
| DEAD-007    | open (axis 06)   | `related:` → archive        | Leave to dead-code axis                                                                     |

## 5. Regression protection

| Guard                                          | Catches                                                                                                       | Red proof                                                                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `tests/audit/gitignoredMarkdownLinks.test.ts`  | Markdown `](…)` hrefs into `LOCAL_ONLY_DIRS` (incl. `docs/plan/archive/`, `.artefacts/`, …) on tracked `*.md` | Scratch `.tmp/hygiene-003-red-proof/bad.md` + `run-detection.mts` reports the archive href; live tree green after greenfield fix |
| Existing `tests/audit/gitignorePolicy.test.ts` | Tracked files under local-only dirs (unchanged)                                                               | Already in suite                                                                                                                 |
| Owner registry                                 | Unregistered test fails `test:registry:check`                                                                 | Confirmed exit 1 until approve                                                                                                   |

Registry updated 2026-11-14 via
`TEST_REGISTRY_APPROVE_REASON=… pnpm run test:registry:approve` (manifest +
`.sig` in working tree, uncommitted).

## 6. Escalations

### E1 — Delete five orphan service JPGs (HYGIENE-001)

- **Options:** (A) approve delete now via `006`; (B) keep files indefinitely.
- **Consequences:** (A) smaller repo, 404 if any external deep-link to old JPG
  URLs; (B) continued dead tracked media.
- **Recommendation:** (A) after one explicit yes.
- **Ready file:** `reports/owner-actions/006-hygiene-001-delete-service-jpgs.md`

### E2 — Register new audit test

- **Options:** (A) `test:registry:approve` per `007`; (B) leave unregistered
  (tier-2 / registry check fails).
- **Consequences:** (A) gate becomes enforceable in `check`; (B) CI/local
  registry red.
- **Recommendation:** (A) after CSP `038` releases the manifest lock (or
  coordinate one approve covering both).
- **Ready file:**
  `reports/owner-actions/007-test-registry-approve-gitignored-md-links.md`

No protected gate scripts were edited. No thresholds weakened.
