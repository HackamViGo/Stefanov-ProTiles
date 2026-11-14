---
kind: index
id: dependencies-supply-chain-report-2026-11-13
title: "Dependencies and supply chain — audit report"
status: active
created: 2026-11-13
updated: 2026-11-13
applies_to: ["**"]
owner: agent
---

## Dependencies and supply chain — 2026-11-13

Parent agent: Phases 0–6. **No git commit or push.** Parent-verified; `pnpm run test:registry:approve` + `pnpm run check` **pass** (2026-11-13).

## Summary

| Area             | Result                                                                       |
| ---------------- | ---------------------------------------------------------------------------- |
| Production deps  | 5 packages — all justified; `pnpm audit --prod` **clean**                    |
| Pin policy       | Exact pins restored (was 3× `^` on dev deps) + gate test                     |
| Security bumps   | `vitest`/`@vitest/coverage-v8` **3.2.6**, `@playwright/test` **1.55.1**      |
| Dev audit        | **7** advisories remain (2 critical tinypool via Vitest 3) — **dev/CI only** |
| Update process   | Documented in `tech-stack.md`, `SECURITY.md`, `contributing.md`              |
| Frozen lockfile  | **Pass** on working-tree copy (`pnpm install --frozen-lockfile`)             |
| Dependabot       | **Not committed** — YAML in report §6; owner adds file                       |
| `pnpm run check` | **Pass** (after registry approve + orphan `dependency-updates.md` removed)   |

---

## 1. Production dependencies

| ID           | Status       | Notes                                                                                      |
| ------------ | ------------ | ------------------------------------------------------------------------------------------ |
| PROD-001–005 | **Verified** | `next`, `react`, `react-dom`, `image-size`, `motion` — roles documented in `tech-stack.md` |
| LIC-001–005  | **Verified** | Direct deps MIT; LGPL libvips transitive allowed in license test                           |
| VULN-prod    | **Verified** | `pnpm audit --prod` → 0                                                                    |

---

## 2. Framework and toolchain (deep zone)

| ID            | Severity | Status         | Decision                                                          |
| ------------- | -------- | -------------- | ----------------------------------------------------------------- |
| FRAME-005     | low      | **Verified**   | Next 16.4.2 stable; optional patch bump later                     |
| FRAME-007     | medium   | **Accepted**   | TS 6.0.3 + ESLint 10 — monitor typescript-eslint peer             |
| FRAME-003–004 | high     | **Documented** | Corepack + pnpm 12.15.0 on Vercel — `deployment.md`               |
| FRAME-002     | medium   | **Escalation** | Vercel default Node 26 vs `engines` `<25` — set dashboard to 24.x |

---

## 3. Dev toolchain size (deep zone)

| ID          | Severity    | Status       |
| ----------- | ----------- | ------------ | ------------------------------------------------------------------ |
| DEV-001–018 | info–medium | **Accepted** | Large `check:light` intentional; overlap depcruise/knip documented |
| DEV-010     | medium      | **Fixed**    | `contributing.md` pre-push row aligned with `.husky/pre-push`      |
| DEV-012     | low         | **Open**     | Duplicate `test:registry:check` in CI — workflow edit owner-only   |

---

## 4. Pinning policy (deep zone)

| ID          | Status    | Action                                                                    |
| ----------- | --------- | ------------------------------------------------------------------------- |
| DEP-PIN-001 | **Fixed** | `husky`, `purgecss`, `stylelint-value-no-unknown-custom-properties` exact |
| DEP-PIN-005 | **Fixed** | Gate: `toolingConfigContract` exact-pin test                              |
| DEP-PIN-002 | **Fixed** | `tech-stack.md` extended pins + update steps                              |

---

## 5. pnpm safety (deep zone)

| ID         | Status         | Notes                                                          |
| ---------- | -------------- | -------------------------------------------------------------- |
| DEP-PM-002 | **Verified**   | `allowBuilds: esbuild` only                                    |
| DEP-PM-004 | **Verified**   | jsx-a11y peer override documented in `pnpm-workspace.yaml`     |
| DEP-PM-003 | **Open (low)** | No repo `.npmrc`; CI frozen, local `pnpm install` — acceptable |

---

## 6. Third-party resources (deep zone)

| ID      | Status       |
| ------- | ------------ | ------------------------------------------------------- |
| EXT-001 | **Verified** | `next/font/google` → self-hosted; no runtime Google CDN |
| EXT-005 | **Verified** | No analytics scripts; CSP first-party                   |

---

## 7. Animation / UI (deep zone)

| ID             | Status       |
| -------------- | ------------ | --------------------------------------------------------- |
| MOTION-001–002 | **Verified** | `motion` only on `/projects*`; re-exports `framer-motion` |
| MOTION-003–004 | **Verified** | Tailwind build-time; minimal utilities in product CSS     |

---

## 8. Vulnerabilities

| ID                    | Severity          | Status         |
| --------------------- | ----------------- | -------------- | -------------------------------------------------------------------------- |
| VULN-001              | critical          | **Fixed**      | Vitest 3.2.6                                                               |
| VULN-004              | high              | **Fixed**      | Playwright 1.55.1                                                          |
| VULN-002–003, 005–009 | critical/moderate | **Open (dev)** | Tinypool/minimatch/glob — need **Vitest 4.1.12+** or owner override policy |

---

## 9. Update process

| ID          | Status         |
| ----------- | -------------- | --------------------------------------------------------- |
| UPD-003–005 | **Fixed**      | Docs in `SECURITY.md`, `contributing.md`, `tech-stack.md` |
| UPD-001     | **Escalation** | Add `.github/dependabot.yml` (template below)             |
| UPD-006     | **Escalation** | Optional CI `pnpm audit` job — workflow safeguard         |

**Dependabot template (owner adds file):**

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    open-pull-requests-limit: 5
    versioning-strategy: increase
```

---

## 10. Guards added

- `tests/gates/toolingConfigContract.test.ts`: exact pins, `pnpm audit --prod`, prod license allowlist
- Registry: **`pnpm run test:registry:approve`** run; `tests/manifest.lock.json` + `.sig` updated

---

## Escalations

1. **Vercel Node 24.x** — Confirm project setting (not Node 26 default).
2. **Vitest 4 migration** — Resolve remaining **critical** dev advisories (tinypool) vs accepting dev-only risk.
3. **Dependabot file** — Commit `.github/dependabot.yml` (template §9).
4. **CI audit gate** — Owner-only workflow change if PRs should fail on dev `pnpm audit`.

---

## Out of scope observations

- Duplicate CI registry step (DEV-012)
- `image-size` optional 2.1.0 minor (not security)

---

## Parent verification log

- Inspected `package.json` pins, `pnpm-lock.yaml` vitest 3.2.6, test file, docs
- `pnpm run build` + `test:e2e` **pass** (after `playwright install chromium`)
- `pnpm audit --prod` **pass**
- `pnpm run test:registry:check` and `pnpm run check` **pass**
