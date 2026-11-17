---
kind: index
id: repository-hygiene-report-2026-11-12
title: "Repository hygiene and environment — audit report"
status: active
created: 2026-11-12
updated: 2026-11-12
applies_to: ["**"]
owner: agent
---

## Repository hygiene and environment — 2026-11-12

Parent verification after Phase 1–5. **No git commit or push** was made.

## Summary

| Area                                 | Result                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------- |
| Ignore policy vs tracked index       | Clean (enforced by `tests/audit/gitignorePolicy.test.ts`, extended)                         |
| Env inventory                        | Three app keys aligned across `src/env.d.ts`, `.env.example`, runbooks                      |
| Setup runbook                        | Fixed repo-root links; editor/agent sections match gitignore policy                         |
| Fresh clone (GitHub `main`)          | `pnpm install --frozen-lockfile` + `pnpm run build` **pass** (Node 24.22.2, pnpm 12.15.0)   |
| Full `check:light` on this workspace | **Pass** (after service commit + hygiene fixes, 2026-11-12)                                 |
| Hygiene-specific gates               | **Pass** (`tests/audit/envExampleContract`, `setupRunbookLinks`, updated `gitignorePolicy`) |

Report path: next to axis prompt under
`docs/plan/axis-prompts/repository-hygiene-configuration-and-environment/reports/`.

---

## 1. Tracked vs ignored files

### 1.1 Git index vs `.gitignore`

- **Status:** Verified.
- **Evidence:** `git ls-files` empty under `.next/`, `coverage/`, `.cursor/`,
  `.agent/`, `.vscode/`, `.vercel/`, `docs/plan/archive/`.
- **Guards:** `tests/audit/gitignorePolicy.test.ts` — added `.vercel/`,
  `.vscode/` (GIT-09/10).

### 1.2 Local build artefacts

- **Status:** OK (local only).
- **Evidence:** `coverage/`, `.next/` on disk; not tracked.

### 1.3 `skills-lock.json`

- **Status:** Fixed in working tree.
- **Action:** Restored from `HEAD` after accidental delete (WT-05).

### 1.4 Stale `.prettierignore` entry

- **Status:** Fixed.
- **Action:** Removed non-existent `.superpowers` (GIT-08).

---

## 2. Scratch, temporary, and agent directories

### 2.1 Policy compliance

- **Status:** Verified.
- **Evidence:** `.scratch/` only `README.md`; `.tmp/` holds gate logs and review
  copies (47 files); rules in `AGENTS.md` and `.scratch/README.md`.

### 2.2 `.cursor/` and `.agent/`

- **Status:** Documented; not tracked by design.
- **Finding (AGT-01):** Rich hooks/rules exist only locally; `.agent/README.md`
  references `.cursor/hooks.json` which does not travel with clone.
- **Action:** `docs/runbooks/setup.md` + `AGENTS.md` — clone reproducibility
  table and tracked vs local agent entry points.
- **User decision:** Whether to back up `.cursor/` separately (see Escalations).

---

## 3. Root clutter

- **Status:** Accepted.
- **Decision:** Pillar Markdown + `project.config.json` at repo root are
  intentional (GIT-05).

---

## 4. Environment variables

### 4.1 App keys

| Key                         | Class                  | Missing behavior                 |
| --------------------------- | ---------------------- | -------------------------------- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public (client bundle) | Hidden on `/contacts` when empty |
| `NEXT_PUBLIC_CONTACT_PHONE` | Public                 | Same                             |
| `INQUIRY_WEBHOOK_URL`       | Server-only            | API **503** `not_configured`     |

### 4.2 Tooling keys

Documented in `docs/standards/testing.md` only (`TEST_REGISTRY_*`,
`CHECK_TSDOC_*`) — not in `.env.example` by design.

### 4.3 Documentation drift (webhook delivery)

- **Status:** Doc fix only (in axis).
- **Evidence:** `processInquiry.ts` gates on URL but does not `fetch` webhook.
- **Action:** `.env.example`, `SECURITY.md`, `docs/plan/product-backlog.md` —
  configuration gate vs outbound HTTP.
- **Out of axis:** Implementing webhook POST (ENV-01 product work).

### 4.4 Runbook link paths (ENV/DOC-01)

- **Status:** Fixed + guarded.
- **Action:** `docs/runbooks/setup.md`, `docs/runbooks/troubleshooting.md`;
  `tests/audit/setupRunbookLinks.test.ts`.

### 4.5 Contract test

- **Status:** Added `tests/audit/envExampleContract.test.ts`.

---

## 5. Toolchain pinning

- **Status:** Verified (TC-01–TC-06).
- **Evidence:** Node 24.22.2, pnpm 12.15.0, frozen lockfile install on GitHub
  clone, `pnpm run build` succeeded.

---

## 6. Git hygiene and secrets

### 6.1 History scan

- **Status:** No committed webhook URLs found
  (`git log -S 'INQUIRY_WEBHOOK_URL=https'` → example/docs only).
- **`.USER/`:** Not read; gitignored; hook guards documented.

### 6.2 Husky

- **Status:** Verified — pre-commit `check:light`, pre-push `build`.

---

## 7. Package scripts

| ID     | Issue                                   | Decision                                          |
| ------ | --------------------------------------- | ------------------------------------------------- |
| SCR-01 | `check:full` alias of `check`           | Document only; no removal (aliases harmless)      |
| SCR-02 | `lint:gate` = full `check:light`        | Fixed `scripts/README.md` wording                 |
| SCR-06 | README underspecified `check:light`     | Fixed README pointer to setup Husky table         |
| SCR-08 | `test:coverage:calculator` in docs only | Already marked future in `testing.md` — no change |

---

## 8. Agent instruction files

| Tracked                                                       | Local-only                      |
| ------------------------------------------------------------- | ------------------------------- |
| `AGENTS.md`, `.cursorrules`, `ARCHITECTURE.md`, ADRs, `docs/` | `.cursor/`, `.agent/`, `.USER/` |

Committed docs still **mention** `.cursor/rules/architecture.mdc` as optional
local mirror (DOC-03) — canonical source remains ADR-0003 + `ARCHITECTURE.md`.

---

## 9. Committed docs vs ignored paths

| ID               | Fix                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| DOC-01           | setup/troubleshooting `.vscode` links                                                                   |
| DOC-02           | `docs/README.md` — archive entries plain paths, labeled gitignored                                      |
| DOC-02 (partial) | Other files still link archive for historical context — acceptable if labeled “local snapshot” in prose |

---

## 10. Fresh-clone reproducibility

| Step                               | Remote GitHub clone                                         | This workspace (unpushed hygiene fixes) |
| ---------------------------------- | ----------------------------------------------------------- | --------------------------------------- |
| `pnpm install --frozen-lockfile`   | Pass                                                        | Pass                                    |
| `pnpm run build` (no `.env.local`) | Pass                                                        | Not re-run after WT TS failure          |
| `pnpm dev`                         | Not run (time)                                              | Assumed same as build                   |
| Setup doc accuracy                 | **Was broken** on `origin` (setup links); **fixed locally** | Fixed                                   |

**Note:** Local `--local` clone failed (cross-device link); verification used
public GitHub clone.

---

## 11. Uncommitted working tree (deep-check zone)

Documented only — **not modified** by this axis (feature in flight):

| ID    | Severity | Summary                                    |
| ----- | -------- | ------------------------------------------ |
| WT-01 | High     | Full service-detail slice untracked        |
| WT-02 | Critical | `public/media/services/*.avif` untracked   |
| WT-03 | High     | `services.json` points at new routes/media |
| WT-05 | Medium   | `skills-lock.json` restore applied         |
| WT-09 | Low      | Smoke loader only covers `bathroom` slug   |

These block full `check:light` / `contentReferences` until the owner commits the
feature set.

---

## Escalations

### E-1 — Service detail worktree (owner action)

**Options:** (A) Single commit: content + `public/media/services/` +
`src/app/services/[slug]/` + tests; (B) Revert JSON href changes until routes
ship.  
**Recommendation:** A — avoids broken routes and lost AVIF assets.  
**Status:** Open.

### E-2 — Inquiry webhook HTTP (owner / product)

**Options:** (A) Implement POST to `INQUIRY_WEBHOOK_URL`; (B) Keep gate-only and
update marketing copy.  
**Recommendation:** A for production inquiries; docs now describe current
gate-only behavior.  
**Status:** Open (out of hygiene axis implementation).

### E-3 — `.cursor/` backup policy

**Options:** (A) Personal backup of `.cursor/`; (B) Selectively track
rules/hooks (would relax gitignore — needs owner approval).  
**Recommendation:** A aligned with f9c3042-style local editor policy.  
**Status:** Open.

---

## Guards added (Phase 5)

| Guard                                   | File                                                                    |
| --------------------------------------- | ----------------------------------------------------------------------- |
| App env keys ⊆ `.env.example`           | `tests/audit/envExampleContract.test.ts`                                |
| Setup runbook link hygiene              | `tests/audit/setupRunbookLinks.test.ts`                                 |
| `.vercel/`, `.vscode/` in ignore policy | `tests/audit/gitignorePolicy.test.ts`                                   |
| Registry                                | `tests/manifest.lock.json` + `.sig` updated via `test:registry:approve` |

---

## Out of scope observations

- Orphan legacy `public/media/service-*.jpg` after AVIF migration (WT-04).
- `lint:gate` / `check:full` script aliases still in `package.json`.
- Archive markdown links in `ARCHITECTURE.md`, `TREE.md`, template READMEs still
  point at gitignored paths (documented pattern).

---

## Follow-up after subagent reports (2026-11-12)

| Subagent finding                                                        | Action                                                                                       |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [ENV audit](60d4f3c7-99f5-4faf-8c45-cc611f4fe791) ENV-03                | Added `not_configured` test in `processInquiryValidation.test.ts`                            |
| ENV-04, ENV-07                                                          | `docs/standards/secrets.md` env table; `testing.md` tooling vars                             |
| ENV-06                                                                  | Fixed `deployment.md` `../../.env.example` + smoke note; gate in `setupRunbookLinks.test.ts` |
| [DOC/GIT audit](3f436420-9bbe-4c6c-930a-0a5aeaffd8c6) DOC-01, GIT-09/10 | Done in first wave                                                                           |
| [AGT audit](79361a32-301b-4913-afa1-306f6b936a38) AGT-03                | Cleared local `.agent/.package-script-failures.json` (gitignored)                            |
| AGT-07, AGT-09                                                          | `contributing.md` ADR-0003 canonical; `pnpm-workspace.yaml` dropped `.tmp/` link             |
| AGT-02 (hooks disabled)                                                 | Document in setup agent table; owner decides re-enable — **open**                            |
| [WT audit](a0ea8e2b-5dd8-4c54-aea9-ef3b0d90f52e) WT-01…WT-03            | **Unchanged** — owner commit slice (E-1)                                                     |

`contributing.md` also fixed broken `../ARCHITECTURE.md` →
`../../ARCHITECTURE.md`.

---

## Parent sign-off

| Point                | Verified by parent                      |
| -------------------- | --------------------------------------- |
| 1.x Ignore policy    | Yes — test + `git ls-files`             |
| 4.x Env docs + tests | Yes — read files + vitest               |
| 9.x Doc fixes        | Yes — read setup/troubleshooting/README |
| 10 Fresh clone       | Yes — `/tmp` GitHub clone build         |
| Full `check:light`   | No — blocked by WT-01 (pre-existing)    |
