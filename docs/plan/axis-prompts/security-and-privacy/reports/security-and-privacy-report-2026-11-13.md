---
kind: index
id: security-and-privacy-report-2026-11-13
title: "Security and privacy — audit report"
status: active
created: 2026-11-13
updated: 2026-11-13
owner: agent
applies_to:
  [
    "src/app/api/inquiry/",
    "src/logic/contacts/",
    "next.config.ts",
    "content/privacy-policy/",
    "content/contacts/",
  ]
---

## Security and privacy — 2026-11-13

Parent agent: Phase 0–6 axis audit. Parallel audit slices; fixes in working tree
(no commit). Parent-verified after `pnpm run check` (run at end of session).

## Executive summary

The marketing surface is small: one write API (`POST /api/inquiry`), public
contact env vars, static/RSC pages, self-hosted fonts, no analytics. Largest
gaps were **missing webhook delivery**, **no HTTP hardening in repo**, **weak
inquiry validation**, and **latent FS helpers**. This run implemented **https
webhook POST**, **field limits and allowlists**, **security headers + CSP (with
theme-boot hash)**, **content path/href guards**, **`dynamicParams = false`**,
and **image-size 2.0.3**. Rate limiting, Turnstile, and **full GDPR privacy
copy** remain **escalations**.

## Threat model (surfaces)

| Surface                        | Data                | Trust boundary     | Pre-audit                                   | Post-fix                                |
| ------------------------------ | ------------------- | ------------------ | ------------------------------------------- | --------------------------------------- |
| `POST /api/inquiry`            | Visitor PII         | Hostile client     | No delivery, thin validation, no rate limit | Validated + webhook POST; no rate limit |
| Calculator handoff query       | Quasi-PII in URL    | Hostile URL        | Parsed to hidden fields                     | Same; referrer policy header added      |
| `readContentJson` / gallery FS | Server files        | Caller allowlist   | No root assert                              | `content/` prefix enforced; slug regex  |
| Marketing JSON → `href`        | Stored links        | Trusted owner JSON | No scheme guard                             | `assertSafeSiteHref` + `/media/` paths  |
| `NEXT_PUBLIC_*` contact        | Business PII        | Public by design   | OK                                          | OK; `tel:` normalized on contacts       |
| Client bundle                  | Env at build        | Build-time         | Only public keys                            | Unchanged (verified)                    |
| Third-party at load            | —                   | —                  | None                                        | None (self-hosted fonts)                |
| Dependencies                   | `image-size` in SSG | Repo AVIF          | High advisory                               | Bumped to 2.0.3                         |

## 1. Inquiry intake and delivery

| ID              | Severity | Summary                       | Status                                                       |
| --------------- | -------- | ----------------------------- | ------------------------------------------------------------ |
| SEC-INQ-001     | Critical | No outbound webhook HTTP      | **Fixed** — `deliverInquiryToWebhook.ts`, 502/504 on failure |
| SEC-INQ-002     | Critical | 200 accepted without delivery | **Fixed** (with 001)                                         |
| SEC-INQ-003     | High     | No rate limit                 | **Escalation** — backlog C6; needs Vercel/app policy         |
| SEC-INQ-004     | High     | Public POST spam              | **Partial** — honeypot kept; rate limit escalated            |
| SEC-INQ-005     | Med      | Weak email/phone rules        | **Fixed** — `inquiryValidatePayload.ts`                      |
| SEC-INQ-006     | Med      | `serviceCategory` unvalidated | **Fixed** — allowlist vs `content/contacts`                  |
| SEC-INQ-007/008 | Med      | Body/JSON size                | **Fixed** — `INQUIRY_MAX_BODY_BYTES`, field caps             |
| SEC-INQ-009     | Low      | Content-Type                  | **Fixed** — 415 on non-JSON                                  |
| SEC-INQ-011–027 | Low/Info | Honeypot, CORS, logging       | **Verified** — documented; no PII logs                       |

**Tests:** `deliverInquiryWebhook.test.ts`, updated `inquiryRoutePost.test.ts`,
`processInquiryValidation.test.ts`.

## 2. Client-supplied calculator data

| ID               | Severity | Summary                      | Status                                                                  |
| ---------------- | -------- | ---------------------------- | ----------------------------------------------------------------------- |
| SEC-CALC-001–003 | High/Med | Size limits                  | **Partial** — inquiry field caps; `parseFlowAnswers` caps open (TS-013) |
| SEC-CALC-006     | Med      | No UI-normalize on server    | **Open** — align with TS-013 (future)                                   |
| SEC-CALC-007     | Med      | Branch vs service mismatch   | **Fixed** — `serviceCategory` mismatch error                            |
| SEC-CALC-008     | Med      | Invalid branch silent accept | **Fixed** — 400 `calculatorBranch: invalid`                             |
| SEC-CALC-009–011 | Med/Low  | Tamper policy                | **Open** — owner policy (soft line kept)                                |
| SEC-CALC-010     | Low      | Partial calculator fields    | **Fixed** — all-or-nothing branch+answers                               |
| SEC-CALC-004/005 | Med/Low  | Message injection            | **Open** — sanitize `calculatorClientTotal` lines (hardening)           |
| SEC-CALC-013     | Med      | Catalog load per POST        | **Open** — rate limit + cache (with C6)                                 |

## 3. Routes, FS, redirects

| ID             | Severity | Summary                     | Status                               |
| -------------- | -------- | --------------------------- | ------------------------------------ |
| SEC-FS-001     | Med      | `readContentJson` traversal | **Fixed** — `assertUnderContentRoot` |
| SEC-FS-002     | Med      | Gallery slug traversal      | **Fixed** — slug regex               |
| SEC-FS-003     | Low      | No security tests           | **Fixed** — security unit tests      |
| SEC-FS-004     | Low      | No `dynamicParams = false`  | **Fixed** — projects + services      |
| SEC-FS-007     | Low–Med  | JSON `href` policy          | **Partial** — catalog + navigation   |
| SEC-FS-008–010 | Info     | No open redirect via config | **Verified**                         |

## 4. XSS and CSP

| ID              | Severity  | Summary              | Status                                  |
| --------------- | --------- | -------------------- | --------------------------------------- |
| SEC-XSS-001     | Med       | No CSP               | **Fixed** — `next.config.ts` headers    |
| SEC-XSS-002     | Low       | Theme inline script  | **Verified** — static; hash in CSP      |
| SEC-XSS-003/004 | Med/Low   | href / photoSrc      | **Partial** — parsers for catalog + nav |
| SEC-XSS-005–011 | Info/Pass | Query, prose, API UI | **Verified**                            |

## 5. Public contact details

| ID              | Severity | Summary                     | Status                                         |
| --------------- | -------- | --------------------------- | ---------------------------------------------- |
| SEC-CONTACT-002 | Info     | Public env by design        | **Verified**                                   |
| SEC-CONTACT-004 | Low      | Inconsistent `tel:`         | **Fixed** — `ContactDetails` uses E.164 helper |
| SEC-CONTACT-005 | Low      | No env format guard         | **Open** — optional logic validation           |
| SEC-CONTACT-010 | Low      | 503 copy vs hidden channels | **Escalation** — TS-018 copy                   |
| SEC-CONTACT-011 | Med      | E2E needs `tel:` in CI      | **Escalation** — workflow env                  |
| SEC-CONTACT-019 | Low      | No `readPublicContact` test | **Fixed**                                      |

## 6. HTTP headers and platform

| ID                  | Severity  | Summary                | Status                                                 |
| ------------------- | --------- | ---------------------- | ------------------------------------------------------ |
| SEC-HEADERS-001–007 | High/Med  | No app headers in repo | **Fixed** — CSP, frame, nosniff, referrer, permissions |
| SEC-HEADERS-002     | Info      | HSTS from Vercel only  | **Escalation** — confirm on custom domain              |
| SEC-HEADERS-010     | Low       | `X-Powered-By`         | **Fixed** — `poweredByHeader: false`                   |
| SEC-HEADERS-011     | Info      | No header gate         | **Fixed** — `securityHeadersContract.test.ts`          |
| SEC-3P-001–008      | Info/Pass | No third-party at load | **Verified**                                           |

Production build emits headers via Next config; **re-verify** on deployed URL
after deploy.

## 7. Secrets, privacy, dependencies

| ID                 | Severity  | Summary                        | Status                                 |
| ------------------ | --------- | ------------------------------ | -------------------------------------- |
| SEC-SECRET-001–008 | Info/Pass | Git ignore, no secrets in tree | **Verified**                           |
| SEC-SECRET-009     | Med       | Webhook URL as bearer          | **Mitigated** — https-only, no logging |
| SEC-PRIV-001–002   | High      | Privacy copy vs form/files     | **Escalation** — legal/owner           |
| SEC-PRIV-003       | Med       | Consent without policy link    | **Escalation** — copy + link           |
| SEC-PRIV-004/012   | Med       | Handoff in URL / headers       | **Partial** — Referrer-Policy header   |
| SEC-PRIV-007       | Med       | No rate limit/captcha          | **Escalation** — C6                    |
| SEC-PRIV-010       | Low       | Success before delivery        | **Fixed** with webhook                 |
| SEC-DEP-001        | High      | `image-size` DoS advisory      | **Fixed** — 2.0.3                      |
| SEC-DEP-003–004    | Info      | Dev deps audit; no Dependabot  | **Open** — hygiene axis                |

## Escalations (owner / hosting)

1. **Anti-abuse (SEC-INQ-003, SEC-PRIV-007):** Vercel firewall, edge rate
   limits, and/or Cloudflare Turnstile (C6). **Recommend:** Turnstile on
   inquiry + modest IP rate limit.
2. **Privacy policy (SEC-PRIV-001–003):** Remove “attachments” claim until
   feature exists; publish retention/rights/controller contact; link consent to
   `/privacy-policy`.
3. **503 copy (SEC-CONTACT-010):** Align `notConfiguredMessage` when public
   channels hidden (TS-018).
4. **CI contact env (SEC-CONTACT-011):** Set test `NEXT_PUBLIC_CONTACT_PHONE` in
   workflow or relax smoke assertion.
5. **Custom domain HSTS:** Confirm Vercel HSTS end-to-end when primary domain
   leaves `*.vercel.app`.
6. **Calculator answer normalization (SEC-CALC-006):** Product/tech decision to
   share UI normalize with `recomputeEstimate` (TS-013).

## Regression guards added

- `tests/gates/securityHeadersContract.test.ts`
- `tests/logic/shared/readContentJson.security.test.ts`
- `tests/logic/shared/listProjectGalleryImages.security.test.ts`
- `tests/logic/shared/assertSafeSiteHref.test.ts`
- `tests/logic/contacts/deliverInquiryWebhook.test.ts`
- `tests/logic/contacts/readPublicContact.test.ts`
- `tests/contracts/contacts/inquiryServiceCategories.test.ts`
- Updated inquiry route/calculator/validation tests

## Verification

- Parent inspected: webhook delivery, validation module, headers in
  `next.config.ts`, FS guards, `dynamicParams`, docs `SECURITY.md` /
  `secrets.md`.
- `pnpm run check`: **exit 0** (parent-verified 2026-11-13).

## Out of scope observations

- **Testing axis report** missing frontmatter blocked `validate-frontmatter`;
  minimal frontmatter added to
  `docs/plan/axis-prompts/testing-and-coverage/reports/testing-and-coverage-report-2026-11-13.md`
  (gate only, not security content).
- **Dev dependency** advisories (vitest/playwright) — not visitor exploit
  surface.

## Final status

| Done criterion                      | Met?                          |
| ----------------------------------- | ----------------------------- |
| Threat model recorded               | Yes                           |
| Confirmed issues fixed or escalated | Yes                           |
| Security headers in build config    | Yes (deploy verify escalated) |
| No secret in client bundle          | Verified                      |
| Anti-abuse decided or escalated     | Escalated                     |
| Privacy docs vs behavior            | Escalated (legal)             |
| Parent verified points              | Yes                           |
| Tests/guards for fixes              | Yes                           |
| No commit/push                      | Yes                           |
